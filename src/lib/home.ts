import {
  DEVICE_ACCENTS,
  LOCK_ACCENTS,
  SPEAKER_TRACKS,
  type SpeakerTrack,
} from '../data/devices';
import type {
  Accent,
  AcFanSpeed,
  AcMode,
  Device,
  DevicePatch,
  DeviceType,
  FridgeMode,
  GearLevel,
  LightColorTemp,
  PurifierLevel,
  RobotMode,
  RobotState,
  TvSource,
  WaterHeaterMode,
} from '../types/home';

/* --------------------------------- 通用工具 -------------------------------- */

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const roundTo = (value: number, digits: number) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

/** 在 [min, max) 区间内取随机数 */
export const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/* --------------------------------- 设备状态 -------------------------------- */

/** 扫地机器人的规范化状态（缺省时由 isOn 推导） */
export function getRobotState(device: Device): RobotState {
  if (device.robotState) return device.robotState;
  return device.isOn ? 'cleaning' : 'docked';
}

/** 设备是否处于“活跃”状态：窗帘看开合度，门锁看上锁，扫地机看清扫/回充，其余看电源 */
export function isDeviceActive(device: Device): boolean {
  if (device.type === 'curtain') return (device.position ?? 0) > 0;
  if (device.type === 'lock') return Boolean(device.locked);
  if (device.type === 'robot') {
    const state = getRobotState(device);
    return state === 'cleaning' || state === 'returning';
  }
  return device.isOn;
}

/**
 * 合并场景 / 操作补丁，并保持派生字段一致：
 * - 窗帘：isOn 跟随 position
 * - 扫地机：isOn 与 robotState 双向同步（场景仅给 isOn 时，按 清扫中 / 回充待命 解释）
 */
export function applyDevicePatch(device: Device, patch: Partial<Device>): Device {
  const next: Device = { ...device, ...patch };

  if (next.type === 'curtain') {
    next.isOn = (next.position ?? 0) > 0;
  }

  if (next.type === 'robot') {
    if (patch.robotState) {
      next.isOn = patch.robotState === 'cleaning' || patch.robotState === 'returning';
    } else if (patch.isOn !== undefined) {
      next.robotState = patch.isOn ? 'cleaning' : 'docked';
    }
    if (next.robotState === undefined) {
      next.robotState = next.isOn ? 'cleaning' : 'docked';
    }
  }

  return next;
}

export function getDeviceAccent(device: Device): Accent {
  if (device.type === 'lock') return device.locked ? LOCK_ACCENTS.locked : LOCK_ACCENTS.unlocked;
  return DEVICE_ACCENTS[device.type];
}

/* --------------------------------- 中文标签 -------------------------------- */

export const DEVICE_TYPE_LABEL: Record<DeviceType, string> = {
  light: '智能灯光',
  ac: '智能空调',
  curtain: '智能窗帘',
  speaker: '智能音响',
  tv: '智能电视',
  purifier: '空气净化器',
  lock: '智能门锁',
  robot: '扫地机器人',
  fridge: '智能冰箱',
  hood: '油烟机',
  heater: '浴霸',
  waterheater: '热水器',
};

export const AC_MODE_LABEL: Record<AcMode, string> = {
  cool: '制冷',
  heat: '制热',
  dry: '除湿',
  fan: '送风',
  sleep: '睡眠',
  auto: '自动',
};

export const AC_FAN_SPEED_LABEL: Record<AcFanSpeed, string> = {
  auto: '自动风',
  low: '低风',
  medium: '中风',
  high: '高风',
};

export const LIGHT_COLOR_TEMP_META: Record<
  LightColorTemp,
  { short: string; label: string; kelvin: string; color: string; rgb: string }
> = {
  warm: { short: '暖', label: '暖光', kelvin: '2700K', color: 'var(--accent-amber)', rgb: 'var(--rgb-accent-amber)' },
  neutral: {
    short: '中性',
    label: '中性光',
    kelvin: '4000K',
    color: 'var(--warm-white)',
    rgb: 'var(--rgb-warm-white)',
  },
  cool: { short: '冷', label: '冷光', kelvin: '6000K', color: 'var(--accent-mist)', rgb: 'var(--rgb-accent-mist)' },
};

export const TV_SOURCE_LABEL: Record<TvSource, string> = {
  hdmi: 'HDMI 1 · 客厅影音',
  cast: '无线投屏',
  live: '电视直播',
};

export const TV_SOURCE_SHORT: Record<TvSource, string> = {
  hdmi: 'HDMI 1',
  cast: '无线投屏',
  live: '电视直播',
};

export const PURIFIER_LEVEL_LABEL: Record<PurifierLevel, string> = {
  low: '静音',
  auto: '自动',
  high: '强劲',
};

export const ROBOT_MODE_LABEL: Record<RobotMode, string> = {
  quiet: '安静',
  standard: '标准',
  strong: '强力',
};

export const ROBOT_STATE_LABEL: Record<RobotState, string> = {
  docked: '回充待命',
  cleaning: '清扫中',
  paused: '已暂停',
  returning: '回充中',
};

export const FRIDGE_MODE_LABEL: Record<FridgeMode, string> = {
  smart: '智能保鲜',
  quick: '速冷模式',
  eco: '节能模式',
};

export const GEAR_LEVEL_LABEL: Record<GearLevel, string> = {
  low: '低档',
  medium: '中档',
  high: '高档',
};

export const HEATER_LEVEL_LABEL: Record<GearLevel, string> = {
  low: '低暖',
  medium: '中暖',
  high: '强暖',
};

export const WATER_MODE_LABEL: Record<WaterHeaterMode, string> = {
  instant: '即热',
  eco: '节能',
};

/** 设备卡片 / 详情抽屉上的一句话当前状态 */
export function getDeviceStatus(device: Device): string {
  switch (device.type) {
    case 'light':
      return device.isOn ? `已开启 · 亮度 ${device.brightness ?? 0}%` : '已关闭';
    case 'ac':
      return device.isOn
        ? `${AC_MODE_LABEL[device.acMode ?? 'cool']} · 目标 ${device.targetTemp ?? 24}°C`
        : '已关闭';
    case 'curtain': {
      const position = device.position ?? 0;
      if (position <= 0) return '已闭合 · 0%';
      if (position >= 100) return '已全开 · 100%';
      return `已打开 · 开合 ${position}%`;
    }
    case 'speaker':
      return device.isOn ? `正在播放 · ${device.track ?? '未选择曲目'}` : '已暂停';
    case 'tv':
      return device.isOn ? `正在播放 · ${TV_SOURCE_LABEL[device.source ?? 'hdmi']}` : '已关闭';
    case 'purifier':
      return device.isOn
        ? `净化中 · ${PURIFIER_LEVEL_LABEL[device.purifierLevel ?? 'auto']}风`
        : '已关闭';
    case 'lock':
      return device.locked ? '已上锁 · 门户安全' : '已解锁 · 请留意门户';
    case 'robot': {
      const state = getRobotState(device);
      if (state === 'cleaning') return `清扫中 · 约剩 ${device.remainingMin ?? 28} 分钟`;
      if (state === 'paused') return '已暂停 · 等待继续清扫';
      if (state === 'returning') return `回充中 · 电量 ${device.battery ?? 0}%`;
      return `回充待命 · 电量 ${device.battery ?? 0}%`;
    }
    case 'fridge':
      return device.isOn
        ? `运行中 · 冷藏 ${device.fridgeTemp ?? 4}°C / 冷冻 ${device.freezerTemp ?? -18}°C`
        : '已关闭';
    case 'hood':
      return device.isOn ? `排风中 · ${GEAR_LEVEL_LABEL[device.hoodLevel ?? 'medium']}` : '已关闭';
    case 'heater':
      return device.isOn
        ? `取暖中 · ${HEATER_LEVEL_LABEL[device.heaterLevel ?? 'medium']}`
        : '已关闭';
    case 'waterheater':
      return device.isOn
        ? `运行中 · 目标 ${device.waterTemp ?? 48}°C · ${WATER_MODE_LABEL[device.waterMode ?? 'eco']}`
        : '已关闭';
  }
}

/** 扫地机器人状态的一句话说明（详情抽屉使用） */
export function getRobotStateDescription(device: Device): string {
  const remaining = device.remainingMin ?? 28;
  switch (getRobotState(device)) {
    case 'cleaning':
      return `正在清扫客厅区域 · 约剩 ${remaining} 分钟，电量会随清扫缓慢下降`;
    case 'paused':
      return '清扫已暂停 · 可以继续清扫，或让它返回充电座';
    case 'returning':
      return '正在返回充电座，片刻后到达并开始充电';
    case 'docked':
      return '已在充电座待命 · 电量会自动补充，随时可以出发';
  }
}

export function getSpeakerTracks(device: Device): SpeakerTrack[] {
  const preset = SPEAKER_TRACKS[device.id];
  if (preset && preset.length > 0) return preset;
  return [{ title: device.track ?? '未选择曲目', duration: device.trackDuration ?? 180 }];
}

/* --------------------------------- 用电功率 -------------------------------- */

/** 单台设备的估算功率（kW） */
export function devicePower(device: Device): number {
  switch (device.type) {
    case 'light':
      return device.isOn ? 0.03 + ((device.brightness ?? 0) / 100) * 0.07 : 0;
    case 'ac':
      if (!device.isOn) return 0.004;
      return (
        0.38 +
        (device.acMode === 'sleep' ? 0.12 : 0.3) +
        Math.abs((device.targetTemp ?? 24) - 26) * 0.015
      );
    case 'curtain':
      return 0.008;
    case 'speaker':
      return device.isOn ? 0.03 + ((device.volume ?? 0) / 100) * 0.06 : 0.004;
    case 'tv':
      return device.isOn ? 0.16 : 0.006;
    case 'purifier':
      if (!device.isOn) return 0.004;
      return device.purifierLevel === 'high' ? 0.075 : device.purifierLevel === 'low' ? 0.028 : 0.045;
    case 'lock':
      return 0.006;
    case 'robot': {
      const state = getRobotState(device);
      if (state !== 'cleaning' && state !== 'returning') return 0.012;
      return device.robotMode === 'strong' ? 0.1 : device.robotMode === 'quiet' ? 0.07 : 0.085;
    }
    case 'fridge': {
      if (!device.isOn) return 0.004;
      const modeExtra =
        device.fridgeMode === 'quick' ? 0.06 : device.fridgeMode === 'eco' ? 0 : 0.02;
      return 0.09 + modeExtra + Math.abs((device.fridgeTemp ?? 4) - 4) * 0.004;
    }
    case 'hood':
      if (!device.isOn) return 0.003;
      return device.hoodLevel === 'high' ? 0.16 : device.hoodLevel === 'low' ? 0.08 : 0.12;
    case 'heater':
      if (!device.isOn) return 0.003;
      return device.heaterLevel === 'high' ? 0.9 : device.heaterLevel === 'low' ? 0.35 : 0.6;
    case 'waterheater':
      if (!device.isOn) return 0.004;
      return device.waterMode === 'instant' ? 0.25 : 0.06;
  }
}

/** 全屋基础负载（路由、网关等待机设备，kW） */
export const BASE_LOAD = 0.21;

/** 全屋实时功率（kW） */
export function computePower(devices: Device[], jitter = 0): number {
  const total = devices.reduce((sum, device) => sum + devicePower(device), BASE_LOAD + jitter);
  return roundTo(Math.max(0.05, total), 3);
}

/* --------------------------------- 空气质量 -------------------------------- */

export interface AqiLevel {
  label: string;
  color: string;
  /** 用于着色胶囊/小标签上的文字色（比 color 更亮，保证对比度） */
  tag: string;
  rgb: string;
}

export function getAqiLevel(aqi: number): AqiLevel {
  if (aqi <= 35) return { label: '优', color: 'var(--success)', tag: 'var(--tag-success)', rgb: 'var(--rgb-success)' };
  if (aqi <= 75) return { label: '良', color: 'var(--accent-amber)', tag: 'var(--tag-amber)', rgb: 'var(--rgb-accent-amber)' };
  if (aqi <= 115) return { label: '轻度污染', color: 'var(--accent-clay)', tag: 'var(--tag-clay)', rgb: 'var(--rgb-accent-clay)' };
  return { label: '中度污染', color: 'var(--danger)', tag: 'var(--tag-danger)', rgb: 'var(--rgb-danger)' };
}

/** 由 AQI 粗略推算 PM2.5 展示值（μg/m³） */
export function derivePm25(aqi: number): number {
  return Math.max(4, Math.round(aqi * 0.52));
}

/* -------------------------------- 场景联动描述 ------------------------------- */

/** 把“场景对某设备的补丁”翻译成一句人话，用于场景页的联动设备清单 */
export function describeScenePatch(device: Device, patch: DevicePatch): string {
  const target = applyDevicePatch(device, patch);

  switch (target.type) {
    case 'light': {
      if (!target.isOn) return '关闭';
      const color = target.colorTemp ? LIGHT_COLOR_TEMP_META[target.colorTemp].label : null;
      return `亮度 ${target.brightness ?? 0}%${color ? ` · ${color}` : ''}`;
    }
    case 'ac':
      if (!target.isOn) return '关闭';
      return `${target.targetTemp ?? 24}°C · ${AC_MODE_LABEL[target.acMode ?? 'cool']} · ${
        AC_FAN_SPEED_LABEL[target.fanSpeed ?? 'auto']
      }`;
    case 'curtain': {
      const position = target.position ?? 0;
      if (position <= 0) return '全部闭合';
      if (position >= 100) return '全部打开';
      return `开合 ${position}%`;
    }
    case 'speaker':
      return target.isOn ? `播放 · 音量 ${target.volume ?? 0}%` : '暂停播放';
    case 'tv':
      return target.isOn ? `开启 · ${TV_SOURCE_SHORT[target.source ?? 'hdmi']}` : '关闭';
    case 'purifier':
      return target.isOn
        ? `开启 · ${PURIFIER_LEVEL_LABEL[target.purifierLevel ?? 'auto']}模式`
        : '关闭';
    case 'lock':
      return target.locked ? '上锁' : '解锁';
    case 'robot': {
      switch (getRobotState(target)) {
        case 'cleaning':
          return '开始清扫';
        case 'paused':
          return '暂停清扫';
        case 'returning':
          return '返回充电';
        case 'docked':
          return '回充待命';
      }
      break;
    }
    case 'fridge':
      if (!target.isOn) return '关闭';
      return `${FRIDGE_MODE_LABEL[target.fridgeMode ?? 'smart']} · ${target.fridgeTemp ?? 4}°C / ${
        target.freezerTemp ?? -18
      }°C`;
    case 'hood':
      return target.isOn ? `开启 · ${GEAR_LEVEL_LABEL[target.hoodLevel ?? 'medium']}` : '关闭';
    case 'heater':
      return target.isOn ? `开启 · ${HEATER_LEVEL_LABEL[target.heaterLevel ?? 'medium']}` : '关闭';
    case 'waterheater':
      return target.isOn
        ? `${target.waterTemp ?? 48}°C · ${WATER_MODE_LABEL[target.waterMode ?? 'eco']}`
        : '关闭';
  }

  return '';
}
