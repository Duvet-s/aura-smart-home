import { motion } from 'framer-motion';
import { Palette } from 'lucide-react';
import { NAV_ITEMS } from '../../data/navigation';
import { useClock } from '../../hooks/useClock';
import { useAppearanceStore } from '../../store/useAppearanceStore';
import { useHomeStore } from '../../store/useHomeStore';
import { Brand } from './Brand';

/** 窄屏顶部栏：品牌 + 实时时钟 + 外观入口 + 可横向滚动的导航胶囊 */
export function MobileNav() {
  const page = useHomeStore((state) => state.page);
  const setPage = useHomeStore((state) => state.setPage);
  const openAppearance = useAppearanceStore((state) => state.openPanel);
  const clock = useClock();

  return (
    <header className="glass-bar sticky top-0 z-40 lg:hidden">
      <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2.5">
        <Brand size="sm" />
        <div className="flex items-center gap-2.5">
          <div className="text-right">
            <p className="tnum font-mono text-[19px] leading-none font-semibold tracking-tight text-white">
              {clock.time}
            </p>
            <p className="mt-1 text-[10px] leading-none text-slate-500">{clock.date}</p>
          </div>
          <button
            type="button"
            data-appearance-open="mobile"
            onClick={openAppearance}
            aria-label="外观设置"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[rgba(var(--rgb-accent-amber),0.28)] bg-[rgba(var(--rgb-accent-amber),0.12)] text-[var(--accent-honey)] transition-colors duration-200 hover:bg-[rgba(var(--rgb-accent-amber),0.2)] hover:text-[var(--accent-amber)]"
          >
            <Palette size={17} strokeWidth={2} />
          </button>
        </div>
      </div>

      <nav aria-label="主导航" className="no-scrollbar flex gap-1.5 overflow-x-auto px-3 pb-3">
        {NAV_ITEMS.map((item) => {
          const active = page === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPage(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex shrink-0 items-center gap-1 rounded-full px-2.5 py-2 text-xs font-medium transition-colors duration-200 sm:gap-1.5 sm:px-3.5 sm:text-[13px] ${
                active
                  ? 'text-white'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 active:bg-white/[0.05]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-nav-active-bg"
                  className="absolute inset-0 rounded-full border border-white/10"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(var(--rgb-accent-amber),0.2) 0%, rgba(var(--rgb-accent-clay),0.18) 100%)',
                    boxShadow: '0 8px 24px -14px rgba(var(--rgb-accent-amber),0.8)',
                  }}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <Icon
                size={15}
                strokeWidth={2}
                className={`relative ${active ? 'text-cyan-300' : 'text-slate-500'}`}
              />
              <span className="relative">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
