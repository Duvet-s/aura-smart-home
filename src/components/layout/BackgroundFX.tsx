import type { CSSProperties } from 'react';
import {
  getCssBackground,
  getEffectiveDim,
  type AppearanceSettings,
} from '../../lib/appearance';
import { useAppearanceStore } from '../../store/useAppearanceStore';

const GRID_MASK = 'radial-gradient(ellipse 85% 55% at 50% 0%, #000 12%, transparent 78%)';

/**
 * 全屏背景层（由「外观」设置驱动）：
 * 预设 / 自定义纯色或双色渐变 / 本地图片（FileReader dataURL，cover 铺满）
 * + 模糊度 + 暗化遮罩（过亮时自动加深，兜底文字可读性）+ 细网格 + 颗粒噪点。
 */
export function BackgroundFX() {
  const fillMode = useAppearanceStore((state) => state.fillMode);
  const presetId = useAppearanceStore((state) => state.presetId);
  const customColorA = useAppearanceStore((state) => state.customColorA);
  const customColorB = useAppearanceStore((state) => state.customColorB);
  const customGradient = useAppearanceStore((state) => state.customGradient);
  const image = useAppearanceStore((state) => state.image);
  const imageBrightness = useAppearanceStore((state) => state.imageBrightness);
  const blur = useAppearanceStore((state) => state.blur);
  const dim = useAppearanceStore((state) => state.dim);

  const settings: AppearanceSettings = {
    fillMode,
    presetId,
    customColorA,
    customColorB,
    customGradient,
    image,
    imageName: null,
    imageBrightness,
    blur,
    dim,
  };

  const isImage = Boolean(image);
  const effectiveDim = getEffectiveDim(settings);

  // 模糊对所有背景来源一致生效（渐变为静态柔光，模糊几乎无视觉变化；图片则明显柔焦）
  const layerStyle: CSSProperties = {
    ...(isImage
      ? {
          backgroundImage: `url("${image}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }
      : {
          background: getCssBackground(settings),
        }),
    filter: blur > 0 ? `blur(${blur}px)` : undefined,
    transform: blur > 0 ? 'scale(1.04)' : undefined,
  };

  return (
    <div
      aria-hidden="true"
      data-bg-fx
      data-bg-kind={isImage ? 'image' : fillMode}
      data-bg-preset={isImage ? 'image' : fillMode === 'preset' ? presetId : 'custom'}
      data-bg-dim={effectiveDim}
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[var(--ink)]"
    >
      {/* 背景主体：预设 / 自定义 / 图片；外扩 6% 以免图片模糊后露出边缘 */}
      <div className="absolute -inset-[6%] transition-[background-color] duration-300" style={layerStyle} />

      {/* 四周轻微暗角，让背景更有层次 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 90% at 50% 0%, transparent 52%, rgba(var(--rgb-ink), 0.58) 100%)',
        }}
      />

      {/* 细网格，向下渐隐（图片背景时不叠加，保持照片干净） */}
      {!isImage && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,246,234,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,246,234,0.03) 1px, transparent 1px)',
            backgroundSize: '72px 72px',
            maskImage: GRID_MASK,
            WebkitMaskImage: GRID_MASK,
          }}
        />
      )}

      {/* 暗化遮罩：手动暗化程度 + 过亮背景自动加深，保证玻璃卡片与文字可读 */}
      <div
        data-bg-dim-layer
        className="absolute inset-0"
        style={{ backgroundColor: `rgba(var(--rgb-ink), ${(effectiveDim / 100).toFixed(3)})` }}
      />

      {/* 颗粒噪点，避免大面积深色/渐变出现色带 */}
      <div
        className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      {/* 顶部极细高光线 */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/15 to-transparent" />
    </div>
  );
}
