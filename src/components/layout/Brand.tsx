interface LogoMarkProps {
  size?: 'sm' | 'md';
}

/** AURA 标志：青蓝到紫的渐变方块 + 声波状「光环」符号 */
export function LogoMark({ size = 'md' }: LogoMarkProps) {
  const box = size === 'sm' ? 'h-9 w-9 rounded-[12px]' : 'h-10 w-10 rounded-[14px]';

  return (
    <div
      className={`relative grid shrink-0 place-items-center bg-linear-to-br from-[var(--accent-amber)] to-[var(--accent-clay)] shadow-[0_0_28px_-6px_rgba(var(--rgb-accent-amber),0.7)] ${box}`}
    >
      <span className="absolute inset-0 rounded-[inherit] ring-1 ring-white/25 ring-inset" />
      <svg
        viewBox="0 0 24 24"
        className="relative h-[62%] w-[62%] text-[var(--ink)]"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="12" cy="12.5" r="2.3" fill="currentColor" />
        <path
          d="M7.4 8.6A6 6 0 0 1 16.6 8.6"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M4.5 6.2A9.8 9.8 0 0 1 19.5 6.2"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.5"
        />
      </svg>
    </div>
  );
}

interface BrandProps {
  size?: 'sm' | 'md';
}

export function Brand({ size = 'md' }: BrandProps) {
  const compact = size === 'sm';
  return (
    <div className="flex min-w-0 items-center gap-3">
      <LogoMark size={size} />
      <div className="min-w-0">
        <p
          className={`text-gradient leading-none font-semibold tracking-[0.26em] ${
            compact ? 'text-[16px]' : 'text-[17px]'
          }`}
        >
          AURA
        </p>
        <p
          className={`leading-none tracking-[0.08em] whitespace-nowrap text-slate-500 ${
            compact ? 'mt-1 text-[10px]' : 'mt-1.5 text-[11px]'
          }`}
        >
          智能家居控制中枢
        </p>
      </div>
    </div>
  );
}
