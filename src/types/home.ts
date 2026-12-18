import type { LucideIcon } from 'lucide-react';

/* ---------------------------------- 导航 ---------------------------------- */

export type PageId = 'overview' | 'rooms' | 'scenes' | 'security' | 'energy';

/* ---------------------------------- 房间 ---------------------------------- */

export type RoomId = 'living' | 'bedroom' | 'study' | 'kitchen' | 'bathroom';

export interface RoomClimate {
  temperature: number;
  humidity: number;
}

/* ---------------------------------- 设备 ---------------------------------- */

export type DeviceType =
  | 'light'
  | 'ac'
  | 'curtain'
  | 'speaker'
  | 'tv'
  | 'purifier'
  | 'lock'
  | 'robot'
  | 'fridge'
  | 'hood'
  | 'heater'
  | 'waterheater';

export type AcMode = 'cool' | 'heat' | 'dry' | 'fan' | 'sleep' | 'auto';
export type AcFanSpeed = 'auto' | 'low' | 'medium' | 'high';
export type LightColorTemp = 'warm' | 'neutral' | 'cool';
export type TvSource = 'hdmi' | 'cast' | 'live';
export type PurifierLevel = 'low' | 'auto' | 'high';
export type RobotMode = 'quiet' | 'standard' | 'strong';
export type RobotState = 'docked' | 'cleaning' | 'paused' | 'returning';
export type GearLevel = 'low' | 'medium' | 'high';
export type FridgeMode = 'smart' | 'quick' | 'eco';
export type WaterHeaterMode = 'instant' | 'eco';

export interface Device {
  id: string;
  name: string;
  room: string;
  type: DeviceType;
  /** 电源开关（灯光 / 空调 / 音响 / 电视 / 净化器 / 扫地机等）；窗帘与门锁以其专属字段为准 */
  isOn: boolean;
  /** 是否进入总览页「常用设备」网格（首批 8 台） */
  featured?: boolean;
  /** 灯光亮度 1–100 */
  brightness?: number;
  /** 灯光色温：暖 / 中性 / 冷 */
  colorTemp?: LightColorTemp;
  /** 空调目标温度 16–30 */
  targetTemp?: number;
  acMode?: AcMode;
  fanSpeed?: AcFanSpeed;
  /** 窗帘开合度 0–100（0 为全闭） */
  position?: number;
  /** 音响 / 电视音量 0–100 */
  volume?: number;
  track?: string;
  /** 当前曲目已播放秒数（模拟进度） */
  trackProgress?: number;
  /** 当前曲目总时长（秒） */
  trackDuration?: number;
  source?: TvSource;
  purifierLevel?: PurifierLevel;
  locked?: boolean;
  battery?: number;
  robotMode?: RobotMode;
  robotState?: RobotState;
  remainingMin?: number;
  /** 冰箱：冷藏室 2–8°C，冷冻室 -24–-16°C */
  fridgeTemp?: number;
  freezerTemp?: number;
  fridgeMode?: FridgeMode;
  /** 油烟机档位 */
  hoodLevel?: GearLevel;
  /** 浴霸取暖档位 */
  heaterLevel?: GearLevel;
  /** 热水器：目标水温 35–60°C */
  waterTemp?: number;
  waterMode?: WaterHeaterMode;
}

/** 场景或手动操作对单个设备施加的局部变更 */
export type DevicePatch = Partial<
  Pick<
    Device,
    | 'isOn'
    | 'brightness'
    | 'colorTemp'
    | 'targetTemp'
    | 'acMode'
    | 'fanSpeed'
    | 'position'
    | 'volume'
    | 'track'
    | 'trackProgress'
    | 'trackDuration'
    | 'source'
    | 'purifierLevel'
    | 'locked'
    | 'robotMode'
    | 'robotState'
    | 'remainingMin'
    | 'fridgeTemp'
    | 'freezerTemp'
    | 'fridgeMode'
    | 'hoodLevel'
    | 'heaterLevel'
    | 'waterTemp'
    | 'waterMode'
  >
>;

/* ---------------------------------- 场景 ---------------------------------- */

export type SceneId = 'home' | 'away' | 'cinema' | 'sleep' | 'morning';

export interface SceneDef {
  id: SceneId;
  name: string;
  tagline: string;
  /** 切换生效后的联动摘要 */
  summary: string;
  icon: LucideIcon;
  from: string;
  to: string;
  rgb: string;
  patches: Record<string, DevicePatch>;
}

/* --------------------------------- 全屋指标 -------------------------------- */

export interface MetricHistory {
  temperature: number[];
  humidity: number[];
  aqi: number[];
  power: number[];
}

export interface HomeMetrics {
  temperature: number;
  humidity: number;
  aqi: number;
  /** 功率的随机波动量（kW），真实功率 = 基础负载 + 设备负载 + 该波动量 */
  powerJitter: number;
  outdoorTemperature: number;
  outdoorHumidity: number;
  history: MetricHistory;
}

/* --------------------------------- 安防 ---------------------------------- */

export type EntryMethod =
  | 'fingerprint'
  | 'face'
  | 'password'
  | 'app'
  | 'scene'
  | 'auto'
  | 'manual'
  | 'failed';

/** 门锁与出入记录的一条时间线记录 */
export interface EntryLog {
  id: string;
  /** HH:mm */
  time: string;
  /** 今天 / 昨天 */
  date: string;
  /** 操作人（如：我、妈妈、未知访客） */
  actor: string;
  method: EntryMethod;
  note: string;
  /** 异常记录（红色标出） */
  abnormal?: boolean;
}

/* --------------------------------- 强调色系 -------------------------------- */

export interface Accent {
  /** 主色（十六进制） */
  from: string;
  /** 渐变的第二个色标 */
  to: string;
  /** 主色的 RGB 三元组，用于拼接 rgba() */
  rgb: string;
}
