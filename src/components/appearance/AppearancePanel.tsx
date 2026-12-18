import { AnimatePresence, motion } from 'framer-motion';
import { ImagePlus, Palette, RotateCcw, Sparkles, Trash2, X } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  APPEARANCE_LIMITS,
  BACKGROUND_PRESETS,
  MAX_IMAGE_FILE_BYTES,
  type BackgroundPresetId,
} from '../../data/appearance';
import {
  getAutoDimFloor,
  getCustomBackground,
  getEffectiveDim,
  readImageFile,
  type AppearanceSettings,
} from '../../lib/appearance';
import { useAppearanceStore } from '../../store/useAppearanceStore';
import { AuraSlider } from '../ui/AuraSlider';

const SLIDER_THEME = {
  accent: 'var(--accent-amber)',
  accentTo: 'var(--accent-clay)',
  rgb: 'var(--rgb-accent-amber)',
};

function SectionTitle({ label, title, hint }: { label: string; title: string; hint?: string }) {
  return (
    <div className="mb-3">
      <p className="text-[10px] font-medium tracking-[0.22em] text-slate-500 uppercase">{label}</p>
      <div className="mt-1 flex items-baseline justify-between gap-3">
        <h3 className="text-[14px] font-semibold tracking-tight text-white">{title}</h3>
        {hint && <span className="text-[11px] text-slate-500">{hint}</span>}
      </div>
    </div>
  );
}

/**
 * 「外观」设置面板：背景 DIY。
 * 预设背景 / 自定义纯色或双色渐变 / 本地图片（FileReader，不上传）/ 模糊度 / 暗化程度 / 恢复默认。
 * 所有设置写入 localStorage，刷新后保留。
 */
export function AppearancePanel() {
  const panelOpen = useAppearanceStore((state) => state.panelOpen);
  const closePanel = useAppearanceStore((state) => state.closePanel);
  const fillMode = useAppearanceStore((state) => state.fillMode);
  const presetId = useAppearanceStore((state) => state.presetId);
  const customColorA = useAppearanceStore((state) => state.customColorA);
  const customColorB = useAppearanceStore((state) => state.customColorB);
  const customGradient = useAppearanceStore((state) => state.customGradient);
  const image = useAppearanceStore((state) => state.image);
  const imageName = useAppearanceStore((state) => state.imageName);
  const imageBrightness = useAppearanceStore((state) => state.imageBrightness);
  const blur = useAppearanceStore((state) => state.blur);
  const dim = useAppearanceStore((state) => state.dim);
  const storageError = useAppearanceStore((state) => state.storageError);
  const setPreset = useAppearanceStore((state) => state.setPreset);
  const setCustomColor = useAppearanceStore((state) => state.setCustomColor);
  const setCustomGradient = useAppearanceStore((state) => state.setCustomGradient);
  const setImage = useAppearanceStore((state) => state.setImage);
  const clearImage = useAppearanceStore((state) => state.clearImage);
  const setBlur = useAppearanceStore((state) => state.setBlur);
  const setDim = useAppearanceStore((state) => state.setDim);
  const reset = useAppearanceStore((state) => state.reset);

  const panelRef = useRef<HTMLElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [reading, setReading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  // 打开时锁定页面滚动、移动焦点；关闭时恢复
  useEffect(() => {
    if (!panelOpen) return;

    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setFileError(null);

    const focusTimer = window.setTimeout(() => panelRef.current?.focus(), 40);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      lastFocusedRef.current?.focus?.();
    };
  }, [panelOpen]);

  // Esc 关闭面板
  useEffect(() => {
    if (!panelOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closePanel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [panelOpen, closePanel]);

  const settings: AppearanceSettings = useMemo(
    () => ({
      fillMode,
      presetId,
      customColorA,
      customColorB,
      customGradient,
      image,
      imageName,
      imageBrightness,
      blur,
      dim,
    }),
    [
      fillMode,
      presetId,
      customColorA,
      customColorB,
      customGradient,
      image,
      imageName,
      imageBrightness,
      blur,
      dim,
    ],
  );

  const autoDimFloor = getAutoDimFloor(settings);
  const effectiveDim = getEffectiveDim(settings);
  const autoDimActive = autoDimFloor > dim;
  const customBackground = getCustomBackground(settings);

  const handlePickFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFileError('请选择图片文件（JPG / PNG / WebP 等）。');
      return;
    }
    if (file.size > MAX_IMAGE_FILE_BYTES) {
      setFileError('图片超过 12 MB，请压缩后再试。');
      return;
    }

    setFileError(null);
    setReading(true);
    try {
      const result = await readImageFile(file);
      setImage({ dataUrl: result.dataUrl, name: result.name, brightness: result.brightness });
    } catch {
      setFileError('图片读取失败，请更换一张本地图片重试。');
    } finally {
      setReading(false);
    }
  };

  const handleReset = () => {
    reset();
    setFileError(null);
  };

  const panelBody = (
    <div className="relative flex h-full min-h-0 flex-col">
      {/* 头部 */}
      <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-5 py-5 sm:px-6">
        <div className="flex items-center gap-3.5">
          <span
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
            style={{
              borderColor: 'rgba(var(--rgb-accent-amber),0.36)',
              backgroundImage:
                'linear-gradient(135deg, rgba(var(--rgb-accent-amber),0.26) 0%, rgba(var(--rgb-accent-clay),0.12) 100%)',
              color: 'var(--accent-honey)',
              boxShadow: '0 0 30px -10px rgba(var(--rgb-accent-amber),0.65)',
            }}
          >
            <Palette size={20} strokeWidth={1.9} />
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[10px] font-medium tracking-[0.22em] text-slate-500 uppercase">
              <span className="h-1 w-1 rounded-full bg-[var(--accent-amber)] shadow-[0_0_10px_rgba(var(--rgb-accent-amber),0.9)]" />
              Appearance · 背景 DIY
            </p>
            <h2
              id="appearance-title"
              className="mt-1.5 text-[19px] leading-tight font-semibold tracking-tight text-white"
            >
              外观设置
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={closePanel}
          aria-label="关闭外观设置"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/[0.1] bg-white/[0.04] text-slate-300 transition-colors duration-200 hover:bg-white/[0.09] hover:text-white"
        >
          <X size={16} />
        </button>
      </div>

      {/* 可滚动内容 */}
      <div className="min-h-0 flex-1 space-y-7 overflow-y-auto px-5 py-5 sm:px-6">
        {/* 预设背景 */}
        <section aria-labelledby="appearance-presets-title">
          <div id="appearance-presets-title">
            <SectionTitle label="Presets" title="预设背景" hint="点击即时生效" />
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {BACKGROUND_PRESETS.map((preset) => {
              const active = !image && fillMode === 'preset' && presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-appearance-preset={preset.id}
                  aria-pressed={active}
                  aria-label={`${preset.name}：${preset.hint}`}
                  title={preset.hint}
                  onClick={() => setPreset(preset.id as BackgroundPresetId)}
                  className={`group rounded-2xl border p-1.5 text-left transition-all duration-200 ${
                    active
                      ? 'border-transparent'
                      : 'border-white/[0.08] bg-white/[0.03] hover:border-white/[0.18] hover:bg-white/[0.06]'
                  }`}
                  style={
                    active
                      ? {
                          borderColor: 'rgba(var(--rgb-accent-amber),0.72)',
                          backgroundColor: 'rgba(var(--rgb-accent-amber),0.1)',
                          boxShadow:
                            'inset 0 1px 0 rgba(255,255,255,0.14), 0 12px 26px -18px rgba(var(--rgb-accent-amber),0.85)',
                        }
                      : undefined
                  }
                >
                  <span
                    className="block h-12 w-full rounded-xl border border-white/15"
                    style={{ background: preset.swatch }}
                    aria-hidden="true"
                  />
                  <span className="mt-1.5 flex items-center justify-between gap-1 px-0.5">
                    <span
                      className={`text-[12px] font-medium whitespace-nowrap ${active ? 'text-white' : 'text-slate-300'}`}
                    >
                      {preset.name}
                    </span>
                    {active && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-amber)] shadow-[0_0_8px_rgba(var(--rgb-accent-amber),0.95)]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 自定义颜色 */}
        <section aria-labelledby="appearance-custom-title">
          <div id="appearance-custom-title">
            <SectionTitle label="Custom" title="自定义颜色" hint="纯色或双色渐变" />
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5">
            <div
              role="group"
              aria-label="自定义背景类型"
              className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1"
            >
              {(
                [
                  { value: false, label: '纯色' },
                  { value: true, label: '双色渐变' },
                ] as const
              ).map((option) => {
                const active = !image && fillMode === 'custom' && customGradient === option.value;
                return (
                  <button
                    key={option.label}
                    type="button"
                    data-appearance-fill={option.value ? 'gradient' : 'solid'}
                    aria-pressed={active}
                    onClick={() => setCustomGradient(option.value)}
                    className={`rounded-lg px-3 py-2 text-[12.5px] font-medium transition-colors duration-200 ${
                      active
                        ? 'text-[var(--ink)]'
                        : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'
                    }`}
                    style={
                      active
                        ? {
                            backgroundImage:
                              'linear-gradient(135deg, var(--accent-honey) 0%, var(--accent-amber) 55%, var(--accent-clay) 100%)',
                            boxShadow: '0 8px 20px -12px rgba(var(--rgb-accent-amber),0.9)',
                          }
                        : undefined
                    }
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <label className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5">
                <span className="text-[12px] text-slate-300">颜色 A</span>
                <span className="flex items-center gap-2">
                  <span className="tnum font-mono text-[10.5px] text-slate-500 uppercase">
                    {customColorA}
                  </span>
                  <span
                    className="relative block h-7 w-7 overflow-hidden rounded-lg border border-white/25"
                    style={{ backgroundColor: customColorA }}
                  >
                    <input
                      type="color"
                      data-appearance-color="a"
                      aria-label="自定义颜色 A"
                      value={customColorA}
                      onChange={(event) => setCustomColor('customColorA', event.target.value)}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </span>
                </span>
              </label>
              <label
                className={`flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 transition-opacity duration-200 ${
                  customGradient ? '' : 'opacity-45'
                }`}
              >
                <span className="text-[12px] text-slate-300">颜色 B</span>
                <span className="flex items-center gap-2">
                  <span className="tnum font-mono text-[10.5px] text-slate-500 uppercase">
                    {customColorB}
                  </span>
                  <span
                    className="relative block h-7 w-7 overflow-hidden rounded-lg border border-white/25"
                    style={{ backgroundColor: customColorB }}
                  >
                    <input
                      type="color"
                      data-appearance-color="b"
                      aria-label="自定义颜色 B"
                      value={customColorB}
                      disabled={!customGradient}
                      onChange={(event) => setCustomColor('customColorB', event.target.value)}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                    />
                  </span>
                </span>
              </label>
            </div>

            <div className="mt-3.5 flex items-center gap-2.5">
              <span className="shrink-0 text-[11px] text-slate-500">预览</span>
              <span
                className="block h-8 flex-1 rounded-lg border border-white/15"
                style={{ background: customBackground }}
                aria-hidden="true"
              />
            </div>
          </div>
        </section>

        {/* 上传图片 */}
        <section aria-labelledby="appearance-image-title">
          <div id="appearance-image-title">
            <SectionTitle label="Photo" title="上传图片" hint="cover 铺满" />
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              data-appearance-upload
              aria-label="选择本地图片作为背景"
              className="sr-only"
              onChange={handlePickFile}
            />

            {image ? (
              <div className="flex items-center gap-3">
                <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[var(--ink-deep)]">
                  <img src={image} alt="" className="h-full w-full object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-medium text-slate-200" data-appearance-image-name>
                    {imageName || '本地图片'}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    平均亮度 {Math.round(imageBrightness * 100)}% · 仅保存在本机浏览器
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={reading}
                      className="rounded-lg border border-white/[0.12] bg-white/[0.05] px-2.5 py-1.5 text-[11.5px] font-medium text-slate-200 transition-colors hover:bg-white/[0.09] hover:text-white disabled:cursor-wait disabled:opacity-50"
                    >
                      {reading ? '读取中…' : '更换图片'}
                    </button>
                    <button
                      type="button"
                      data-appearance-image-remove
                      onClick={clearImage}
                      className="flex items-center gap-1 rounded-lg border border-[rgba(var(--rgb-danger),0.3)] bg-[rgba(var(--rgb-danger),0.1)] px-2.5 py-1.5 text-[11.5px] font-medium text-[var(--danger-soft)] transition-colors hover:bg-[rgba(var(--rgb-danger),0.18)]"
                    >
                      <Trash2 size={12} />
                      移除图片
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={reading}
                data-appearance-upload-button
                className="flex w-full items-center gap-3 rounded-xl border border-dashed border-white/20 bg-white/[0.02] px-4 py-4 text-left transition-colors duration-200 hover:border-[rgba(var(--rgb-accent-amber),0.5)] hover:bg-white/[0.05] disabled:cursor-wait disabled:opacity-60"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/[0.12] bg-white/[0.05] text-[var(--accent-honey)]">
                  <ImagePlus size={18} strokeWidth={1.9} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-medium text-slate-200">
                    {reading ? '正在读取图片…' : '选择本地图片'}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-500">
                    支持 JPG / PNG / WebP，最大 12 MB
                  </span>
                </span>
              </button>
            )}

            <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500">
              <Sparkles size={12} className="mt-0.5 shrink-0 text-[var(--accent-amber)]" />
              图片仅通过 FileReader 在本机浏览器读取，不会上传到任何服务器。
            </p>
            {fileError && (
              <p
                role="alert"
                className="mt-2.5 rounded-lg border border-[rgba(var(--rgb-danger),0.3)] bg-[rgba(var(--rgb-danger),0.1)] px-3 py-2 text-[11.5px] text-[var(--danger-soft)]"
              >
                {fileError}
              </p>
            )}
          </div>
        </section>

        {/* 调节 */}
        <section aria-labelledby="appearance-tune-title">
          <div id="appearance-tune-title">
            <SectionTitle label="Tune" title="画面调节" hint="保证文字清晰可读" />
          </div>
          <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5">
            <div data-appearance-blur>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label htmlFor="appearance-blur-range" className="text-[12.5px] text-slate-300">
                  背景模糊度
                </label>
                <span className="tnum font-mono text-[12px] font-medium text-[var(--accent-honey)]">
                  {blur}px
                </span>
              </div>
              <AuraSlider
                id="appearance-blur-range"
                value={blur}
                min={APPEARANCE_LIMITS.blur.min}
                max={APPEARANCE_LIMITS.blur.max}
                step={APPEARANCE_LIMITS.blur.step}
                onChange={setBlur}
                label="背景模糊度"
                valueText={`${blur} 像素`}
                {...SLIDER_THEME}
              />
            </div>

            <div data-appearance-dim>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label htmlFor="appearance-dim-range" className="text-[12.5px] text-slate-300">
                  背景暗化程度
                </label>
                <span className="tnum font-mono text-[12px] font-medium text-[var(--accent-honey)]">
                  {effectiveDim}%
                </span>
              </div>
              <AuraSlider
                id="appearance-dim-range"
                value={dim}
                min={APPEARANCE_LIMITS.dim.min}
                max={APPEARANCE_LIMITS.dim.max}
                step={APPEARANCE_LIMITS.dim.step}
                onChange={setDim}
                label="背景暗化程度"
                valueText={`${dim}%`}
                {...SLIDER_THEME}
              />
              <p
                data-appearance-autodim={autoDimActive ? 'true' : 'false'}
                className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500"
              >
                {autoDimActive ? (
                  <>
                    <Sparkles size={12} className="mt-0.5 shrink-0 text-[var(--accent-amber)]" />
                    <span>
                      当前背景较亮，遮罩已自动加深至{' '}
                      <span className="tnum font-medium text-slate-300">{effectiveDim}%</span>
                      ，确保卡片与文字清晰可读。
                    </span>
                  </>
                ) : (
                  <span>背景过亮时会自动加深遮罩，确保卡片与文字清晰可读。</span>
                )}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* 底部操作 */}
      <div className="border-t border-white/[0.08] px-5 py-4 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 text-[11px] leading-relaxed text-slate-500">
            {storageError
              ? '当前设置未能写入本地存储（图片可能过大），刷新后可能不会保留。'
              : '设置自动保存到本机浏览器，刷新后保留。'}
          </p>
          <button
            type="button"
            data-appearance-reset
            onClick={handleReset}
            className="flex shrink-0 items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.05] px-3 py-2 text-[12px] font-medium text-slate-200 transition-colors duration-200 hover:border-[rgba(var(--rgb-accent-amber),0.45)] hover:bg-white/[0.09] hover:text-white"
          >
            <RotateCcw size={13} />
            恢复默认
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <AnimatePresence>
      {panelOpen && (
        <motion.div
          key="appearance-backdrop"
          data-appearance-backdrop
          className="fixed inset-0 z-50 bg-[var(--ink-deep)]/65 backdrop-blur-[6px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={closePanel}
        />
      )}
      {panelOpen && (
        <motion.aside
          key="appearance-panel"
          ref={panelRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="appearance-title"
          data-appearance-panel
          className="glass-overlay fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col overflow-hidden outline-none sm:m-3 sm:h-[calc(100%-1.5rem)] sm:rounded-[26px] sm:border"
          initial={{ x: '104%', opacity: 0.5 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '104%', opacity: 0.5, transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] } }}
          transition={{ type: 'spring', stiffness: 340, damping: 36, mass: 0.9 }}
        >
          {panelBody}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
