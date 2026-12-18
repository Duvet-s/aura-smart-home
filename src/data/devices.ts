import {
  Blinds,
  Bot,
  Cast,
  CookingPot,
  Droplets,
  Fan,
  Flame,
  Heater,
  Lightbulb,
  Lock,
  LockOpen,
  MonitorPlay,
  MoonStar,
  Radio,
  Refrigerator,
  RefreshCw,
  ShowerHead,
  Snowflake,
  Speaker,
  Tv,
  Wind,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Accent, AcMode, Device, DeviceType, TvSource } from '../types/home';

/** 设备类型 → 卡片强调色（主色渐变 + RGB 三元组） */
export const DEVICE_ACCENTS: Record<DeviceType, Accent> = {
  light: { from: 'var(--accent-amber)', to: 'var(--accent-clay)', rgb: 'var(--rgb-accent-amber)' },
  /* 空调保留一丝清凉感：小面积鼠尾草绿 → 雾蓝点缀 */
  ac: { from: 'var(--accent-sage)', to: 'var(--accent-mist)', rgb: 'var(--rgb-accent-sage)' },
  curtain: { from: 'var(--accent-clay)', to: 'var(--accent-terracotta)', rgb: 'var(--rgb-accent-clay)' },
  speaker: { from: 'var(--accent-terracotta)', to: 'var(--accent-clay)', rgb: 'var(--rgb-accent-terracotta)' },
  tv: { from: 'var(--accent-mist)', to: 'var(--accent-clay)', rgb: 'var(--rgb-accent-mist)' },
  purifier: { from: 'var(--accent-sage)', to: 'var(--accent-honey)', rgb: 'var(--rgb-accent-sage)' },
  lock: { from: 'var(--success)', to: 'var(--accent-amber)', rgb: 'var(--rgb-success)' },
  robot: { from: 'var(--accent-clay)', to: 'var(--accent-amber)', rgb: 'var(--rgb-accent-clay)' },
  /* 冰箱：雾蓝 → 鼠尾草绿，冷色仅作小面积点缀 */
  fridge: { from: 'var(--accent-mist)', to: 'var(--accent-sage)', rgb: 'var(--rgb-accent-mist)' },
  hood: { from: 'var(--accent-clay)', to: 'var(--accent-amber)', rgb: 'var(--rgb-accent-clay)' },
  heater: { from: 'var(--accent-amber)', to: 'var(--accent-clay)', rgb: 'var(--rgb-accent-amber)' },
  waterheater: { from: 'var(--accent-amber)', to: 'var(--accent-clay)', rgb: 'var(--rgb-accent-amber)' },
};

/** 门锁按“已上锁 / 已解锁”切换强调色：上锁为安全绿，解锁为提醒琥珀 */
export const LOCK_ACCENTS: Record<'locked' | 'unlocked', Accent> = {
  locked: { from: 'var(--success)', to: 'var(--accent-amber)', rgb: 'var(--rgb-success)' },
  unlocked: { from: 'var(--accent-amber)', to: 'var(--accent-clay)', rgb: 'var(--rgb-accent-amber)' },
};

const DEVICE_ICONS: Record<DeviceType, LucideIcon> = {
  light: Lightbulb,
  ac: Snowflake,
  curtain: Blinds,
  speaker: Speaker,
  tv: Tv,
  purifier: Wind,
  lock: Lock,
  robot: Bot,
  fridge: Refrigerator,
  hood: CookingPot,
  heater: Heater,
  waterheater: ShowerHead,
};

export function getDeviceIcon(device: Device): LucideIcon {
  if (device.type === 'lock' && !device.locked) return LockOpen;
  return DEVICE_ICONS[device.type];
}

/** 空调模式选项（卡片控制区与设备详情抽屉共用） */
export const AC_MODE_OPTIONS: { id: AcMode; label: string; icon: LucideIcon }[] = [
  { id: 'cool', label: '制冷', icon: Snowflake },
  { id: 'heat', label: '制热', icon: Flame },
  { id: 'dry', label: '除湿', icon: Droplets },
  { id: 'fan', label: '送风', icon: Fan },
  { id: 'sleep', label: '睡眠', icon: MoonStar },
  { id: 'auto', label: '自动', icon: RefreshCw },
];

/** 电视信号源选项（设备详情抽屉使用） */
export const TV_SOURCE_OPTIONS: { id: TvSource; label: string; desc: string; icon: LucideIcon }[] = [
  { id: 'hdmi', label: 'HDMI 1', desc: '影音输入', icon: MonitorPlay },
  { id: 'cast', label: '无线投屏', desc: '手机 / 平板', icon: Cast },
  { id: 'live', label: '电视直播', desc: '直播频道', icon: Radio },
];

export interface SpeakerTrack {
  title: string;
  duration: number;
}

/** 各音响的模拟播放列表（曲目与时长，无真实音频） */
export const SPEAKER_TRACKS: Record<string, SpeakerTrack[]> = {
  'living-speaker': [
    { title: '夜航电台 · Lo-Fi', duration: 214 },
    { title: '城市雨夜 · Ambient', duration: 186 },
    { title: '午夜爵士 · Jazz', duration: 242 },
  ],
  'study-speaker': [
    { title: '专注歌单 · 轻音乐', duration: 186 },
    { title: '白噪音 · 雨落窗台', duration: 300 },
    { title: '古典精选 · 钢琴', duration: 228 },
  ],
};

export const ROOM_FILTERS = ['全部', '客厅', '玄关', '全屋'] as const;
export type RoomFilter = (typeof ROOM_FILTERS)[number];

/**
 * 全屋设备的初始数据（全部为本地模拟）。
 * 前 8 台标记 featured，进入总览页「常用设备」网格；其余设备按房间归入房间页。
 */
export const INITIAL_DEVICES: Device[] = [
  /* ------------------------------ 总览 · 常用设备 ------------------------------ */
  {
    id: 'living-light',
    name: '客厅灯光',
    room: '客厅',
    type: 'light',
    isOn: true,
    featured: true,
    brightness: 72,
    colorTemp: 'warm',
  },
  {
    id: 'living-ac',
    name: '空调',
    room: '客厅',
    type: 'ac',
    isOn: true,
    featured: true,
    targetTemp: 24,
    acMode: 'cool',
    fanSpeed: 'auto',
  },
  {
    id: 'living-curtain',
    name: '窗帘',
    room: '客厅',
    type: 'curtain',
    isOn: true,
    featured: true,
    position: 100,
  },
  {
    id: 'living-speaker',
    name: '音响',
    room: '客厅',
    type: 'speaker',
    isOn: false,
    featured: true,
    volume: 45,
    track: '夜航电台 · Lo-Fi',
    trackProgress: 68,
    trackDuration: 214,
  },
  {
    id: 'living-tv',
    name: '电视',
    room: '客厅',
    type: 'tv',
    isOn: false,
    featured: true,
    volume: 30,
    source: 'hdmi',
  },
  {
    id: 'living-purifier',
    name: '空气净化器',
    room: '客厅',
    type: 'purifier',
    isOn: true,
    featured: true,
    purifierLevel: 'auto',
  },
  {
    id: 'entry-lock',
    name: '门锁',
    room: '玄关',
    type: 'lock',
    isOn: false,
    featured: true,
    locked: true,
    battery: 86,
  },
  {
    id: 'whole-robot',
    name: '扫地机器人',
    room: '全屋',
    type: 'robot',
    isOn: false,
    featured: true,
    robotMode: 'standard',
    robotState: 'docked',
    battery: 78,
    remainingMin: 28,
  },

  /* --------------------------------- 主卧 --------------------------------- */
  {
    id: 'bedroom-light',
    name: '主卧灯光',
    room: '主卧',
    type: 'light',
    isOn: false,
    brightness: 40,
    colorTemp: 'warm',
  },
  {
    id: 'bedroom-ac',
    name: '主卧空调',
    room: '主卧',
    type: 'ac',
    isOn: false,
    targetTemp: 26,
    acMode: 'cool',
    fanSpeed: 'auto',
  },
  {
    id: 'bedroom-curtain',
    name: '主卧窗帘',
    room: '主卧',
    type: 'curtain',
    isOn: false,
    position: 0,
  },

  /* --------------------------------- 书房 --------------------------------- */
  {
    id: 'study-lamp',
    name: '书房台灯',
    room: '书房',
    type: 'light',
    isOn: true,
    brightness: 60,
    colorTemp: 'neutral',
  },
  {
    id: 'study-speaker',
    name: '书房音响',
    room: '书房',
    type: 'speaker',
    isOn: false,
    volume: 35,
    track: '专注歌单 · 轻音乐',
    trackProgress: 42,
    trackDuration: 186,
  },

  /* --------------------------------- 厨房 --------------------------------- */
  {
    id: 'kitchen-fridge',
    name: '冰箱',
    room: '厨房',
    type: 'fridge',
    isOn: true,
    fridgeTemp: 4,
    freezerTemp: -18,
    fridgeMode: 'smart',
  },
  {
    id: 'kitchen-hood',
    name: '油烟机',
    room: '厨房',
    type: 'hood',
    isOn: false,
    hoodLevel: 'medium',
  },

  /* -------------------------------- 卫生间 -------------------------------- */
  {
    id: 'bath-heater',
    name: '浴霸',
    room: '卫生间',
    type: 'heater',
    isOn: false,
    heaterLevel: 'medium',
  },
  {
    id: 'bath-waterheater',
    name: '热水器',
    room: '卫生间',
    type: 'waterheater',
    isOn: true,
    waterTemp: 48,
    waterMode: 'eco',
  },
];
