import {
  BACKGROUND_PRESETS,
  DEFAULT_BLUR,
  DEFAULT_CUSTOM_COLORS,
  DEFAULT_DIM,
  DEFAULT_PRESET_ID,
  MAX_IMAGE_EDGE,
  type BackgroundPresetId,
} from '../data/appearance';

/** 背景来源：预设 / 自定义颜色；上传了图片时图片优先 */
export type FillMode = 'preset' | 'custom';

export interface AppearanceSettings {
  fillMode: FillMode;
  presetId: BackgroundPresetId;
  customColorA: string;
  customColorB: string;
  customGradient: boolean;
  /** FileReader 读到的 dataURL（仅保存在本机浏览器，不上传服务器） */
  image: string | null;
  imageName: string | null;
  /** 图片平均亮度（0–1），用于自动加深遮罩 */
  imageBrightness: number;
  /** 背景模糊度（px） */
  blur: number;
  /** 背景暗化程度（%） */
  dim: number;
}

export const APPEARANCE_STORAGE_KEY = 'aura.appearance.v1';

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  fillMode: 'preset',
  presetId: DEFAULT_PRESET_ID,
  customColorA: DEFAULT_CUSTOM_COLORS.a,
  customColorB: DEFAULT_CUSTOM_COLORS.b,
  customGradient: true,
  image: null,
  imageName: null,
  imageBrightness: 0,
  blur: DEFAULT_BLUR,
  dim: DEFAULT_DIM,
};

/**
 * 各预设最亮区域的平均 sRGB 亮度（0–1，心算自其光晕叠加后的近似值）。
 * 用于计算“自动加深遮罩”的下限，保证预设背景上的文字对比度达标。
 */
const PRESET_BRIGHTNESS: Record<BackgroundPresetId, number> = {
  sunset: 0.3,
  cream: 0.3,
  terracotta: 0.31,
  caramel: 0.29,
  mist: 0.2,
  midnight: 0.22,
};

/** 可读性兜底：玻璃层 + 文字对比度达标所允许的背景最大 sRGB 亮度（预设与纯色/渐变） */
const READABLE_BACKGROUND_LIMIT = 0.24;
/** 图片背景内容复杂、局部可能更亮，允许的亮度上限更保守 */
const IMAGE_READABLE_LIMIT = 0.15;
/** 暗化遮罩叠加的底色（与 --ink 一致）的 sRGB 近似亮度 */
const INK_LIGHTNESS = 0.09;
/** 自动遮罩的最大百分比 */
const MAX_AUTO_DIM = 95;

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
}

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** 颜色亮度：按人眼感知加权的 sRGB 均值（0–1） */
export function hexBrightness(hex: string): number {
  if (!isHexColor(hex)) return 0;
  const [r, g, b] = hexToRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/**
 * 保证文字可读所需的最小暗化比例（%）。
 * 推导：暗化后背景 sRGB ≈ b·(1-d) + ink·d ≤ READABLE_BACKGROUND_LIMIT
 *  ⇒ d ≥ (b − limit) / (b − ink)。
 */
export function computeAutoDimFloor(brightness: number, limit = READABLE_BACKGROUND_LIMIT): number {
  if (!Number.isFinite(brightness) || brightness <= limit) return 0;
  const denominator = Math.max(0.05, brightness - INK_LIGHTNESS);
  const ratio = (brightness - limit) / denominator;
  return Math.min(MAX_AUTO_DIM, Math.max(0, Math.ceil(ratio * 100)));
}

/** 当前背景来源的亮度（0–1） */
export function getSourceBrightness(settings: AppearanceSettings): number {
  if (settings.image) return settings.imageBrightness;
  if (settings.fillMode === 'custom') {
    const a = hexBrightness(settings.customColorA);
    const b = hexBrightness(settings.customColorB);
    return settings.customGradient ? Math.max(a, b) : a;
  }
  return PRESET_BRIGHTNESS[settings.presetId] ?? 0;
}

/** 当前设置对应的自动暗化下限（%）：图片背景采用更严格的亮度上限 */
export function getAutoDimFloor(settings: AppearanceSettings): number {
  const limit = settings.image ? IMAGE_READABLE_LIMIT : READABLE_BACKGROUND_LIMIT;
  return computeAutoDimFloor(getSourceBrightness(settings), limit);
}

/** 实际生效的暗化比例（%）：手动值不低于自动可读性下限 */
export function getEffectiveDim(settings: AppearanceSettings): number {
  return clampNumber(Math.max(settings.dim, getAutoDimFloor(settings)), 0, MAX_AUTO_DIM);
}

/** 自定义纯色 / 双色渐变对应的 CSS background */
export function getCustomBackground(settings: AppearanceSettings): string {
  const a = isHexColor(settings.customColorA) ? settings.customColorA : DEFAULT_APPEARANCE.customColorA;
  const b = isHexColor(settings.customColorB) ? settings.customColorB : DEFAULT_APPEARANCE.customColorB;
  return settings.customGradient ? `linear-gradient(135deg, ${a} 0%, ${b} 100%)` : a;
}

/** 预设背景的 CSS background（读不到时回退到默认预设） */
export function getPresetBackground(presetId: BackgroundPresetId): string {
  return (BACKGROUND_PRESETS.find((preset) => preset.id === presetId) ?? BACKGROUND_PRESETS[0])
    .background;
}

/** 当前设置对应的背景（不含图片）CSS background */
export function getCssBackground(settings: AppearanceSettings): string {
  return settings.fillMode === 'custom'
    ? getCustomBackground(settings)
    : getPresetBackground(settings.presetId);
}

/** 从 localStorage 读取外观设置；任何异常/非法字段都回退到默认值 */
export function loadAppearance(): AppearanceSettings {
  try {
    const raw = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APPEARANCE };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_APPEARANCE };
    const value = parsed as Partial<Record<keyof AppearanceSettings, unknown>>;
    const presetIds = BACKGROUND_PRESETS.map((preset) => preset.id);
    const presetId =
      typeof value.presetId === 'string' && presetIds.includes(value.presetId as BackgroundPresetId)
        ? (value.presetId as BackgroundPresetId)
        : DEFAULT_APPEARANCE.presetId;
    const image = typeof value.image === 'string' && value.image.startsWith('data:image/') ? value.image : null;

    return {
      fillMode: value.fillMode === 'custom' ? 'custom' : 'preset',
      presetId,
      customColorA: isHexColor(value.customColorA) ? value.customColorA : DEFAULT_APPEARANCE.customColorA,
      customColorB: isHexColor(value.customColorB) ? value.customColorB : DEFAULT_APPEARANCE.customColorB,
      customGradient: typeof value.customGradient === 'boolean' ? value.customGradient : true,
      image,
      imageName: image && typeof value.imageName === 'string' ? value.imageName.slice(0, 120) : null,
      imageBrightness:
        image && typeof value.imageBrightness === 'number' && Number.isFinite(value.imageBrightness)
          ? clampNumber(value.imageBrightness, 0, 1)
          : 0,
      blur:
        typeof value.blur === 'number' && Number.isFinite(value.blur)
          ? clampNumber(Math.round(value.blur), 0, 40)
          : DEFAULT_APPEARANCE.blur,
      dim:
        typeof value.dim === 'number' && Number.isFinite(value.dim)
          ? clampNumber(Math.round(value.dim), 0, 85)
          : DEFAULT_APPEARANCE.dim,
    };
  } catch {
    return { ...DEFAULT_APPEARANCE };
  }
}

/** 写入 localStorage；配额不足等异常返回 false（调用方保留内存中的设置） */
export function saveAppearance(settings: AppearanceSettings): boolean {
  try {
    window.localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('图片解码失败'));
    image.src = src;
  });
}

/** 在离屏 canvas 上计算图片平均亮度（0–1） */
function measureBrightness(image: HTMLImageElement): number {
  const size = 32;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return 0;
  try {
    ctx.drawImage(image, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);
    let total = 0;
    let weightSum = 0;
    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3] / 255;
      if (alpha === 0) continue;
      total += (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) * alpha;
      weightSum += alpha;
    }
    return weightSum > 0 ? clampNumber(total / weightSum / 255, 0, 1) : 0;
  } catch {
    return 0;
  }
}

export interface ImageReadResult {
  dataUrl: string;
  name: string;
  brightness: number;
}

/**
 * 用 FileReader 读取本地图片（不上传服务器）：
 * - 先读取原图 dataURL，再用 canvas 下采样（最长边 ≤ 1600px）并转 JPEG，控制体积以便写入 localStorage
 * - 同时计算平均亮度，供背景过亮时自动加深遮罩
 */
export async function readImageFile(file: File): Promise<ImageReadResult> {
  const original = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('图片读取失败'));
    reader.readAsDataURL(file);
  });
  if (!original) throw new Error('图片读取失败');

  const image = await loadImageElement(original);
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  if (!width || !height) throw new Error('图片尺寸异常');

  const brightness = measureBrightness(image);
  const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(width, height));
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  // 小尺寸且本身较小的图片可以直接保留原 dataURL；其余统一下采样为 JPEG
  const needsReencode = scale < 1 || original.length > 700_000 || file.type !== 'image/jpeg';
  if (!needsReencode) {
    return { dataUrl: original, name: file.name, brightness };
  }

  try {
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // 透明 PNG 铺在暖色底上，避免转 JPEG 后出现白块
      ctx.fillStyle = '#171009';
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      ctx.drawImage(image, 0, 0, targetWidth, targetHeight);
      const jpeg = canvas.toDataURL('image/jpeg', 0.82);
      if (jpeg.startsWith('data:image/')) return { dataUrl: jpeg, name: file.name, brightness };
    }
  } catch {
    // 无法重编码时回退到原始 dataURL
  }
  return { dataUrl: original, name: file.name, brightness };
}
