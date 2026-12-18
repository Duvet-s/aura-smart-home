import type { CSSProperties } from 'react';

interface AuraSliderProps {
  /** 可选的 id，便于外部 <label htmlFor> 关联 */
  id?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  label: string;
  accent: string;
  accentTo?: string;
  rgb: string;
  valueText?: string;
}

/**
 * 基于原生 range 的自定义滑杆：
 * 轨道用强调色渐变填充，滑块带光晕；键盘方向键同样可用。
 */
export function AuraSlider({
  id,
  value,
  min,
  max,
  step = 1,
  onChange,
  disabled = false,
  label,
  accent,
  accentTo,
  rgb,
  valueText,
}: AuraSliderProps) {
  const percent = ((value - min) / (max - min)) * 100;
  const style = {
    '--fill': `${Math.min(100, Math.max(0, percent))}%`,
    '--range-accent': accent,
    '--range-accent-2': accentTo ?? accent,
    '--range-glow': rgb,
  } as CSSProperties;

  return (
    <input
      id={id}
      type="range"
      className="aura-range"
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      aria-label={label}
      aria-valuetext={valueText}
      onChange={(event) => onChange(Number(event.target.value))}
      style={style}
    />
  );
}
