import { CalendarDays, CalendarRange, PlugZap, ShowerHead, Snowflake, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** 估算电价（元 / kWh，模拟值） */
export const ELECTRICITY_PRICE = 0.56;

/** 功率曲线窗口长度：每 2 秒追加一点，48 点覆盖最近约 96 秒 */
export const POWER_SERIES_LENGTH = 48;
export const POWER_SAMPLE_INTERVAL_MS = 2000;

export interface EnergyStatDef {
  id: 'today' | 'week' | 'month';
  label: string;
  sublabel: string;
  value: number;
  decimals: number;
  /** 与上一周期相比的变化百分比（负数为下降） */
  delta: number;
  compare: string;
  icon: LucideIcon;
  from: string;
  to: string;
  rgb: string;
}

/** 今日 / 本周 / 本月用电统计（本地模拟数据） */
export const ENERGY_STATS: EnergyStatDef[] = [
  {
    id: 'today',
    label: '今日用电',
    sublabel: '00:00 至今',
    value: 7.42,
    decimals: 2,
    delta: -8.2,
    compare: '较昨日',
    icon: Zap,
    from: 'var(--accent-amber)',
    to: 'var(--accent-clay)',
    rgb: 'var(--rgb-accent-amber)',
  },
  {
    id: 'week',
    label: '本周用电',
    sublabel: '本周一至今',
    value: 48.6,
    decimals: 1,
    delta: -5.1,
    compare: '较上周',
    icon: CalendarRange,
    from: 'var(--accent-clay)',
    to: 'var(--accent-terracotta)',
    rgb: 'var(--rgb-accent-clay)',
  },
  {
    id: 'month',
    label: '本月用电',
    sublabel: '12 月累计',
    value: 203.8,
    decimals: 1,
    delta: 3.4,
    compare: '较上月',
    icon: CalendarDays,
    from: 'var(--accent-terracotta)',
    to: 'var(--accent-amber)',
    rgb: 'var(--rgb-accent-terracotta)',
  },
];

export interface EnergyTip {
  id: string;
  tag: string;
  title: string;
  description: string;
  saving: string;
  icon: LucideIcon;
  color: string;
  rgb: string;
}

/** 节能建议（模拟文案） */
export const ENERGY_TIPS: EnergyTip[] = [
  {
    id: 'tip-ac',
    tag: '空调',
    title: '制冷设定 26°C 更省电',
    description: '每调高 1°C 约可省 6–8% 电耗，搭配客厅风扇体感同样舒适。',
    saving: '预计每月可省 12 kWh',
    icon: Snowflake,
    color: 'var(--tag-amber)',
    rgb: 'var(--rgb-accent-amber)',
  },
  {
    id: 'tip-waterheater',
    tag: '热水器',
    title: '节能保温 + 洗澡前即热',
    description: '日常保持节能模式，洗澡前 30 分钟切到即热，避免全天反复加热。',
    saving: '预计每月可省 8 kWh',
    icon: ShowerHead,
    color: 'var(--tag-mist)',
    rgb: 'var(--rgb-accent-mist)',
  },
  {
    id: 'tip-standby',
    tag: '待机',
    title: '离家场景一键断电',
    description: '出门前启用「离家」场景关闭闲置灯光与家电，减少待机功耗。',
    saving: '预计每月可省 5 kWh',
    icon: PlugZap,
    color: 'var(--tag-success)',
    rgb: 'var(--rgb-success)',
  },
];
