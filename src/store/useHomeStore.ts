import { create } from 'zustand';
import { INITIAL_DEVICES } from '../data/devices';
import { POWER_SERIES_LENGTH } from '../data/energy';
import { INITIAL_ROOM_CLIMATE } from '../data/rooms';
import { SCENES } from '../data/scenes';
import { INITIAL_ENTRY_LOGS } from '../data/security';
import {
  applyDevicePatch,
  clamp,
  computePower,
  getRobotState,
  randomBetween,
  roundTo,
} from '../lib/home';
import type {
  Device,
  DevicePatch,
  EntryLog,
  EntryMethod,
  HomeMetrics,
  PageId,
  RoomClimate,
  RoomId,
  SceneId,
} from '../types/home';

const HISTORY_LENGTH = 14;
const TICK_INTERVAL_MS = 3000;
const MAX_ENTRY_LOGS = 30;

function pushSample(series: number[], value: number): number[] {
  return [...series.slice(-(HISTORY_LENGTH - 1)), value];
}

/** 生成一段以 end 收尾、带轻微起伏的历史曲线（用于迷你折线图） */
function seedSeries(end: number, spread: number, digits: number): number[] {
  const head = Array.from({ length: HISTORY_LENGTH - 1 }, (_, index) =>
    roundTo(
      end + Math.sin((index + 1) * 0.82) * spread + randomBetween(-spread * 0.3, spread * 0.3),
      digits,
    ),
  );
  return [...head, end];
}

function createInitialMetrics(devices: Device[]): HomeMetrics {
  const temperature = 24.6;
  const humidity = 52;
  const aqi = 24;
  const power = computePower(devices, 0);
  return {
    temperature,
    humidity,
    aqi,
    powerJitter: 0,
    outdoorTemperature: 11.2,
    outdoorHumidity: 43,
    history: {
      temperature: seedSeries(temperature, 0.22, 1),
      humidity: seedSeries(humidity, 1.0, 0),
      aqi: seedSeries(aqi, 1.8, 0),
      power: seedSeries(power, 0.035, 3),
    },
  };
}

function createInitialRoomMetrics(): Record<RoomId, RoomClimate> {
  return {
    living: { ...INITIAL_ROOM_CLIMATE.living },
    bedroom: { ...INITIAL_ROOM_CLIMATE.bedroom },
    study: { ...INITIAL_ROOM_CLIMATE.study },
    kitchen: { ...INITIAL_ROOM_CLIMATE.kitchen },
    bathroom: { ...INITIAL_ROOM_CLIMATE.bathroom },
  };
}

/** 播种一段以当前功率收尾的历史曲线，让能耗页首次打开就有完整的滚动窗口 */
function seedPowerSeries(end: number, length: number): number[] {
  const series = Array.from({ length }, (_, index) => {
    const t = index / Math.max(1, length - 1);
    const wave = Math.sin(t * Math.PI * 3.1) * 0.045 + Math.sin(t * Math.PI * 7.3 + 1.2) * 0.02;
    return roundTo(Math.max(0.2, end + wave + randomBetween(-0.03, 0.03)), 3);
  });
  series[length - 1] = end;
  return series;
}

/* ----------------------------- 门锁出入记录联动 ----------------------------- */

let liveLogSeq = 0;

function formatLogTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function createLiveLog(method: EntryMethod, note: string): EntryLog {
  liveLogSeq += 1;
  const now = new Date();
  return {
    id: `log-live-${now.getTime()}-${liveLogSeq}`,
    time: formatLogTime(now),
    date: '今天',
    actor: '我',
    method,
    note,
  };
}

/**
 * 门锁状态发生切换时，在出入记录时间线顶部插入一条新记录。
 * 仅当 entry-lock 的 locked 字段真正变化时才插入（重复上锁不会产生噪声记录）。
 */
function syncLockLogs(
  prevDevices: Device[],
  nextDevices: Device[],
  logs: EntryLog[],
  method: EntryMethod,
  unlockNote: string,
  lockNote: string,
): EntryLog[] {
  const before = prevDevices.find((device) => device.id === 'entry-lock');
  const after = nextDevices.find((device) => device.id === 'entry-lock');
  if (!before || !after || before.locked === after.locked) return logs;

  const log = createLiveLog(method, after.locked ? lockNote : unlockNote);
  return [log, ...logs].slice(0, MAX_ENTRY_LOGS);
}

function toggleState(device: Device): Device {
  switch (device.type) {
    case 'curtain':
      return applyDevicePatch(device, { position: (device.position ?? 0) > 0 ? 0 : 100 });
    case 'lock':
      return { ...device, locked: !device.locked };
    case 'robot': {
      const state = getRobotState(device);
      // 清扫中 / 回充中被关闭 → 暂停；暂停或待命被打开 → 开始 / 继续清扫
      if (state === 'cleaning' || state === 'returning') {
        return applyDevicePatch(device, { robotState: 'paused' });
      }
      const remaining = device.remainingMin ?? 0;
      return applyDevicePatch(device, {
        robotState: 'cleaning',
        remainingMin: remaining > 0 ? remaining : 28,
      });
    }
    default:
      return { ...device, isOn: !device.isOn };
  }
}

function hasDeviceChanged(prev: Device, next: Device): boolean {
  return (Object.keys(next) as (keyof Device)[]).some((key) => prev[key] !== next[key]);
}

/** 每 3 秒推进一次与时间相关的设备状态：音响曲目进度、扫地机电量与状态 */
function advanceTimedDevices(devices: Device[], elapsedSeconds: number): Device[] {
  let changed = false;

  const next = devices.map((device) => {
    if (device.type === 'speaker' && device.isOn) {
      const duration = Math.max(1, device.trackDuration ?? 180);
      const progress = ((device.trackProgress ?? 0) + elapsedSeconds) % duration;
      changed = true;
      return { ...device, trackProgress: roundTo(progress, 1) };
    }

    if (device.type === 'robot') {
      const state = getRobotState(device);
      const battery = device.battery ?? 78;

      if (state === 'cleaning') {
        const nextBattery = Math.max(20, battery - 1);
        const nextRemaining = Math.max(0, (device.remainingMin ?? 28) - 1);
        changed = true;
        return nextRemaining <= 0
          ? applyDevicePatch(device, { robotState: 'docked', battery: nextBattery, remainingMin: 0 })
          : applyDevicePatch(device, { battery: nextBattery, remainingMin: nextRemaining });
      }

      if (state === 'returning') {
        changed = true;
        return applyDevicePatch(device, {
          robotState: 'docked',
          battery: Math.min(100, battery + 2),
        });
      }

      if (state === 'docked' && battery < 100) {
        changed = true;
        return applyDevicePatch(device, { battery: Math.min(100, battery + 1) });
      }
    }

    return device;
  });

  return changed ? next : devices;
}

/** 各房间温湿度随本房间设备（空调、油烟机、浴霸、热水器）缓慢变化 */
function advanceRoomClimate(
  prev: Record<RoomId, RoomClimate>,
  devices: Device[],
  living: RoomClimate,
): Record<RoomId, RoomClimate> {
  const byId = (id: string) => devices.find((device) => device.id === id);
  const bedroomAc = byId('bedroom-ac');
  const hood = byId('kitchen-hood');
  const heater = byId('bath-heater');
  const waterHeater = byId('bath-waterheater');

  const bedroomPrev = prev.bedroom;
  const bedroomBias = bedroomAc?.isOn
    ? ((bedroomAc.targetTemp ?? 26) - bedroomPrev.temperature) * 0.06
    : (25.2 - bedroomPrev.temperature) * 0.03;
  const bedroom: RoomClimate = {
    temperature: roundTo(
      clamp(bedroomPrev.temperature + bedroomBias + randomBetween(-0.12, 0.12), 18, 32),
      1,
    ),
    humidity: Math.round(
      clamp(
        bedroomPrev.humidity + (bedroomAc?.isOn ? -0.12 : 0) + randomBetween(-0.5, 0.5),
        38,
        68,
      ),
    ),
  };

  const studyPrev = prev.study;
  const study: RoomClimate = {
    temperature: roundTo(
      clamp(studyPrev.temperature + (24.1 - studyPrev.temperature) * 0.05 + randomBetween(-0.1, 0.1), 18, 30),
      1,
    ),
    humidity: Math.round(
      clamp(studyPrev.humidity + (48 - studyPrev.humidity) * 0.06 + randomBetween(-0.6, 0.6), 38, 66),
    ),
  };

  const kitchenPrev = prev.kitchen;
  // 油烟机开启时厨房缓慢升温并稳定在 25.5°C 左右，关闭后回落至 23.4°C
  const kitchenTarget = hood?.isOn ? 25.5 : 23.4;
  const kitchenBias = (kitchenTarget - kitchenPrev.temperature) * (hood?.isOn ? 0.066 : 0.04);
  const kitchen: RoomClimate = {
    temperature: roundTo(
      clamp(kitchenPrev.temperature + kitchenBias + randomBetween(-0.08, 0.08), 18, 30),
      1,
    ),
    humidity: Math.round(
      clamp(
        kitchenPrev.humidity +
          (hood?.isOn ? -0.15 : 0) +
          (56 - kitchenPrev.humidity) * 0.04 +
          randomBetween(-0.5, 0.5),
        40,
        72,
      ),
    ),
  };

  const bathPrev = prev.bathroom;
  const heaterLevel = heater?.heaterLevel ?? 'medium';
  // 浴霸按档位把卫生间温度带向 24.5 / 25.5 / 27°C，关闭后回落至 23°C
  const heaterOffset = heaterLevel === 'high' ? 4 : heaterLevel === 'low' ? 1.5 : 2.5;
  const bathroomTarget = heater?.isOn ? 23.0 + heaterOffset : 23.0;
  const bathroomBias = (bathroomTarget - bathPrev.temperature) * (heater?.isOn ? 0.11 : 0.05);
  const bathroom: RoomClimate = {
    temperature: roundTo(
      clamp(bathPrev.temperature + bathroomBias + randomBetween(-0.1, 0.1), 18, 32),
      1,
    ),
    humidity: Math.round(
      clamp(
        bathPrev.humidity +
          (heater?.isOn ? -0.25 : 0) +
          (waterHeater?.isOn ? 0.15 : 0) +
          (62 - bathPrev.humidity) * 0.04 +
          randomBetween(-0.5, 0.5),
        40,
        82,
      ),
    ),
  };

  return {
    living: { temperature: living.temperature, humidity: living.humidity },
    bedroom,
    study,
    kitchen,
    bathroom,
  };
}

interface HomeState {
  /* ---------------------------------- 状态 ---------------------------------- */
  page: PageId;
  devices: Device[];
  /** 当前生效的场景；手动改动任一设备后回到 null（自定义） */
  activeScene: SceneId | null;
  metrics: HomeMetrics;
  /** 房间页：当前选中的房间 */
  selectedRoom: RoomId;
  /** 各房间的实时温湿度 */
  roomMetrics: Record<RoomId, RoomClimate>;
  /** 设备详情抽屉：当前打开的设备 id（null 表示关闭） */
  detailDeviceId: string | null;
  /** 安防模式：true 为布防警戒中，false 为已撤防 */
  securityArmed: boolean;
  /** 门锁与出入记录（最新在上，门锁解锁 / 上锁时自动在顶部新增） */
  entryLogs: EntryLog[];
  /** 能耗页：每 2 秒追加的实时功率采样序列（kW） */
  powerSeries: number[];

  /* ---------------------------------- 动作 ---------------------------------- */
  setPage: (page: PageId) => void;
  setSelectedRoom: (room: RoomId) => void;
  openDeviceDetail: (id: string) => void;
  closeDeviceDetail: () => void;
  setSecurityArmed: (armed: boolean) => void;
  /** 能耗页：追加一个当前全屋功率采样点 */
  samplePower: () => void;
  toggleDevice: (id: string) => void;
  patchDevice: (id: string, patch: DevicePatch) => void;
  /** 应用场景并返回实际发生变化的设备数量 */
  applyScene: (sceneId: SceneId) => number;
  /** 每 3 秒推进一次模拟数据 */
  tick: () => void;
}

const initialDevices = INITIAL_DEVICES.map((device) => ({ ...device }));
const initialPower = computePower(initialDevices, 0);

export const useHomeStore = create<HomeState>()((set, get) => ({
  page: 'overview',
  devices: initialDevices,
  activeScene: null,
  metrics: createInitialMetrics(initialDevices),
  selectedRoom: 'living',
  roomMetrics: createInitialRoomMetrics(),
  detailDeviceId: null,
  securityArmed: false,
  entryLogs: INITIAL_ENTRY_LOGS.map((log) => ({ ...log })),
  powerSeries: seedPowerSeries(initialPower, POWER_SERIES_LENGTH),

  setPage: (page) => set({ page }),

  setSelectedRoom: (room) => set({ selectedRoom: room }),

  openDeviceDetail: (id) => set({ detailDeviceId: id }),

  closeDeviceDetail: () => set({ detailDeviceId: null }),

  setSecurityArmed: (armed) => set({ securityArmed: armed }),

  samplePower: () =>
    set((state) => ({
      powerSeries: [
        ...state.powerSeries.slice(-(POWER_SERIES_LENGTH - 1)),
        computePower(state.devices, state.metrics.powerJitter),
      ],
    })),

  toggleDevice: (id) =>
    set((state) => {
      const devices = state.devices.map((device) =>
        device.id === id ? toggleState(device) : device,
      );
      return {
        devices,
        activeScene: null,
        entryLogs: syncLockLogs(
          state.devices,
          devices,
          state.entryLogs,
          'app',
          '手机 App 远程解锁',
          '手机 App 远程上锁',
        ),
      };
    }),

  patchDevice: (id, patch) =>
    set((state) => {
      const devices = state.devices.map((device) =>
        device.id === id ? applyDevicePatch(device, patch) : device,
      );
      return {
        devices,
        activeScene: null,
        entryLogs: syncLockLogs(
          state.devices,
          devices,
          state.entryLogs,
          'app',
          '手机 App 远程解锁',
          '手机 App 远程上锁',
        ),
      };
    }),

  applyScene: (sceneId) => {
    const scene = SCENES.find((item) => item.id === sceneId);
    if (!scene) return 0;

    const { devices, entryLogs } = get();
    let changed = 0;
    const nextDevices = devices.map((device) => {
      const patch = scene.patches[device.id];
      if (!patch) return device;
      const candidate = applyDevicePatch(device, patch);
      if (hasDeviceChanged(device, candidate)) changed += 1;
      return candidate;
    });

    set({
      devices: nextDevices,
      activeScene: sceneId,
      entryLogs: syncLockLogs(
        devices,
        nextDevices,
        entryLogs,
        'scene',
        `「${scene.name}」场景联动解锁`,
        `「${scene.name}」场景联动上锁`,
      ),
    });
    return changed;
  },

  tick: () => {
    const { metrics, devices, roomMetrics } = get();

    // 与时间相关的设备状态：音响进度、扫地机电量与状态
    const nextDevices = advanceTimedDevices(devices, TICK_INTERVAL_MS / 1000);

    // 温度：空调开启时缓慢趋向目标温度，否则略向室温漂移；叠加小幅噪声
    const activeAc = nextDevices.find((device) => device.type === 'ac' && device.isOn);
    const temperatureBias = activeAc
      ? ((activeAc.targetTemp ?? 25) - metrics.temperature) * 0.03
      : 0.025;
    const temperature = roundTo(
      clamp(metrics.temperature + temperatureBias + randomBetween(-0.12, 0.12), 18, 30),
      1,
    );

    const humidity = clamp(
      Math.round(metrics.humidity + randomBetween(-0.5, 0.5) + (activeAc ? -0.06 : 0.05)),
      42,
      62,
    );

    // 空气质量：净化器开启时逐步改善，关闭时缓慢回升
    const purifier = nextDevices.find((device) => device.type === 'purifier');
    const aqiBias = purifier?.isOn
      ? purifier.purifierLevel === 'high'
        ? -1
        : purifier.purifierLevel === 'low'
          ? -0.35
          : -0.7
      : 0.6;
    const aqi = Math.round(clamp(metrics.aqi + aqiBias + randomBetween(-1.5, 1.5), 8, 60));

    const powerJitter = roundTo(
      clamp(metrics.powerJitter + randomBetween(-0.02, 0.02), -0.035, 0.035),
      3,
    );
    const power = computePower(nextDevices, powerJitter);

    const outdoorTemperature = roundTo(
      clamp(metrics.outdoorTemperature + randomBetween(-0.1, 0.1), 9, 14),
      1,
    );
    const outdoorHumidity = Math.round(
      clamp(metrics.outdoorHumidity + randomBetween(-0.6, 0.6), 38, 48),
    );

    const nextRoomMetrics = advanceRoomClimate(roomMetrics, nextDevices, {
      temperature,
      humidity,
    });

    const patch: Partial<HomeState> = {
      metrics: {
        ...metrics,
        temperature,
        humidity,
        aqi,
        powerJitter,
        outdoorTemperature,
        outdoorHumidity,
        history: {
          temperature: pushSample(metrics.history.temperature, temperature),
          humidity: pushSample(metrics.history.humidity, humidity),
          aqi: pushSample(metrics.history.aqi, aqi),
          power: pushSample(metrics.history.power, power),
        },
      },
      roomMetrics: nextRoomMetrics,
    };
    if (nextDevices !== devices) patch.devices = nextDevices;

    set(patch);
  },
}));

export { TICK_INTERVAL_MS };
