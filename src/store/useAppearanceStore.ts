import { create } from 'zustand';
import type { BackgroundPresetId } from '../data/appearance';
import {
  DEFAULT_APPEARANCE,
  clampNumber,
  loadAppearance,
  saveAppearance,
  type AppearanceSettings,
} from '../lib/appearance';

interface AppearanceState extends AppearanceSettings {
  /** 外观设置面板是否打开（不参与持久化） */
  panelOpen: boolean;
  /** 最近一次写入 localStorage 失败（如配额不足），面板据此给出提示 */
  storageError: boolean;
  openPanel: () => void;
  closePanel: () => void;
  setPreset: (id: BackgroundPresetId) => void;
  setCustomColor: (key: 'customColorA' | 'customColorB', value: string) => void;
  setCustomGradient: (value: boolean) => void;
  setImage: (payload: { dataUrl: string; name: string; brightness: number }) => void;
  clearImage: () => void;
  setBlur: (value: number) => void;
  setDim: (value: number) => void;
  reset: () => void;
}

function pickSettings(state: AppearanceState): AppearanceSettings {
  return {
    fillMode: state.fillMode,
    presetId: state.presetId,
    customColorA: state.customColorA,
    customColorB: state.customColorB,
    customGradient: state.customGradient,
    image: state.image,
    imageName: state.imageName,
    imageBrightness: state.imageBrightness,
    blur: state.blur,
    dim: state.dim,
  };
}

/** 启动时从 localStorage 恢复上次选择 */
const initialSettings = loadAppearance();

export const useAppearanceStore = create<AppearanceState>()((set, get) => {
  /** 合并设置 → 持久化 → 更新状态（持久化失败只标记提示，状态仍生效） */
  const apply = (patch: Partial<AppearanceSettings>) => {
    const next: AppearanceSettings = { ...pickSettings(get()), ...patch };
    const storageError = !saveAppearance(next);
    set({ ...patch, storageError });
  };

  return {
    ...initialSettings,
    panelOpen: false,
    storageError: false,

    openPanel: () => set({ panelOpen: true }),
    closePanel: () => set({ panelOpen: false }),

    setPreset: (id) =>
      apply({ fillMode: 'preset', presetId: id, image: null, imageName: null, imageBrightness: 0 }),

    setCustomColor: (key, value) =>
      apply({
        fillMode: 'custom',
        [key]: value,
        image: null,
        imageName: null,
        imageBrightness: 0,
      }),

    setCustomGradient: (value) =>
      apply({
        fillMode: 'custom',
        customGradient: value,
        image: null,
        imageName: null,
        imageBrightness: 0,
      }),

    setImage: ({ dataUrl, name, brightness }) =>
      apply({ image: dataUrl, imageName: name, imageBrightness: brightness }),

    clearImage: () => apply({ image: null, imageName: null, imageBrightness: 0 }),

    setBlur: (value) => apply({ blur: clampNumber(Math.round(value), 0, 40) }),

    setDim: (value) => apply({ dim: clampNumber(Math.round(value), 0, 85) }),

    reset: () => apply({ ...DEFAULT_APPEARANCE }),
  };
});
