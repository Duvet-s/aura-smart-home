/**
 * 外观 · 背景 DIY 的预设与默认值。
 * 预设全部基于暖色系设计令牌（4 款暖色 + 2 款中性），点击即时生效。
 */

export type BackgroundPresetId = 'sunset' | 'cream' | 'terracotta' | 'caramel' | 'mist' | 'midnight';

export interface BackgroundPreset {
  id: BackgroundPresetId;
  name: string;
  hint: string;
  /** 面板里的小色块示意 */
  swatch: string;
  /** 铺满背景层的 CSS background（纯径向光晕 + 线性底色） */
  background: string;
}

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: 'sunset',
    name: '落日橙',
    hint: '琥珀与陶土橙的默认暖色',
    swatch: 'linear-gradient(135deg, #3a1e0a 0%, #f5a524 56%, #e07856 100%)',
    background:
      'radial-gradient(56% 50% at 12% 6%, rgba(var(--rgb-accent-amber), 0.14) 0%, transparent 62%), ' +
      'radial-gradient(50% 46% at 88% 10%, rgba(var(--rgb-accent-clay), 0.2) 0%, transparent 64%), ' +
      'radial-gradient(70% 56% at 50% 102%, rgba(var(--rgb-accent-terracotta), 0.2) 0%, transparent 70%), ' +
      'linear-gradient(165deg, #2a1709 0%, #1f130a 52%, var(--ink) 100%)',
  },
  {
    id: 'cream',
    name: '奶油杏',
    hint: '柔和的杏色晨光',
    swatch: 'linear-gradient(135deg, #3a2a18 0%, #ffd9b0 56%, #f2b58c 100%)',
    background:
      'radial-gradient(56% 50% at 16% 6%, rgba(255, 224, 184, 0.18) 0%, transparent 64%), ' +
      'radial-gradient(48% 46% at 86% 12%, rgba(var(--rgb-accent-peach), 0.16) 0%, transparent 64%), ' +
      'radial-gradient(68% 56% at 46% 102%, rgba(var(--rgb-accent-caramel), 0.16) 0%, transparent 72%), ' +
      'linear-gradient(165deg, #2a1d10 0%, #20160c 55%, var(--ink) 100%)',
  },
  {
    id: 'terracotta',
    name: '陶土红',
    hint: '陶土与赤陶的浓郁暖意',
    swatch: 'linear-gradient(135deg, #3a1710 0%, #e07856 56%, #c95b3c 100%)',
    background:
      'radial-gradient(54% 50% at 14% 8%, rgba(var(--rgb-accent-clay), 0.2) 0%, transparent 62%), ' +
      'radial-gradient(50% 46% at 86% 10%, rgba(var(--rgb-accent-terracotta), 0.2) 0%, transparent 64%), ' +
      'radial-gradient(70% 56% at 50% 102%, rgba(140, 52, 36, 0.2) 0%, transparent 72%), ' +
      'linear-gradient(165deg, #2b130d 0%, #1f100b 55%, #160d09 100%)',
  },
  {
    id: 'caramel',
    name: '焦糖棕',
    hint: '沉稳的焦糖咖啡色',
    swatch: 'linear-gradient(135deg, #33200f 0%, #c98a3c 56%, #a06228 100%)',
    background:
      'radial-gradient(54% 50% at 16% 8%, rgba(var(--rgb-accent-caramel), 0.18) 0%, transparent 64%), ' +
      'radial-gradient(48% 46% at 86% 12%, rgba(160, 98, 40, 0.16) 0%, transparent 64%), ' +
      'radial-gradient(68% 56% at 50% 102%, rgba(120, 72, 28, 0.16) 0%, transparent 72%), ' +
      'linear-gradient(165deg, #291a0d 0%, #1e140b 55%, #161009 100%)',
  },
  {
    id: 'mist',
    name: '雾灰',
    hint: '中性灰调，安静克制',
    swatch: 'linear-gradient(135deg, #2b2825 0%, #cfc6b8 56%, #8f877c 100%)',
    background:
      'radial-gradient(54% 50% at 14% 8%, rgba(207, 198, 184, 0.12) 0%, transparent 62%), ' +
      'radial-gradient(48% 46% at 86% 12%, rgba(150, 142, 130, 0.12) 0%, transparent 64%), ' +
      'radial-gradient(68% 56% at 50% 102%, rgba(110, 102, 92, 0.14) 0%, transparent 72%), ' +
      'linear-gradient(165deg, #221f1b 0%, #1a1815 55%, #141210 100%)',
  },
  {
    id: 'midnight',
    name: '深夜蓝',
    hint: '留给偏爱冷色的你',
    swatch: 'linear-gradient(135deg, #131c2e 0%, #4e6ea8 56%, #344e80 100%)',
    background:
      'radial-gradient(54% 50% at 14% 8%, rgba(78, 110, 168, 0.2) 0%, transparent 64%), ' +
      'radial-gradient(48% 46% at 86% 12%, rgba(52, 78, 128, 0.2) 0%, transparent 64%), ' +
      'radial-gradient(68% 56% at 50% 102%, rgba(30, 44, 80, 0.22) 0%, transparent 72%), ' +
      'linear-gradient(165deg, #111827 0%, #0d121e 55%, #0b0e16 100%)',
  },
];

export const DEFAULT_PRESET_ID: BackgroundPresetId = 'sunset';

/** 滑杆范围 */
export const APPEARANCE_LIMITS = {
  blur: { min: 0, max: 40, step: 1 },
  dim: { min: 0, max: 85, step: 1 },
} as const;

export const DEFAULT_CUSTOM_COLORS = {
  a: '#f5a524',
  b: '#e07856',
} as const;

/** 背景暗化的默认手动值（%），与自动可读性下限配合使用 */
export const DEFAULT_BLUR = 14;
export const DEFAULT_DIM = 28;

/** 图片上传限制：超过该体积直接提示，不下发到 FileReader */
export const MAX_IMAGE_FILE_BYTES = 12 * 1024 * 1024;
/** 图片下采样后的最长边（控制 dataURL 体积，保证 localStorage 可保存） */
export const MAX_IMAGE_EDGE = 1600;
