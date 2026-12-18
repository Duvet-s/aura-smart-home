import { motion } from 'framer-motion';
import { Palette } from 'lucide-react';
import { NAV_ITEMS } from '../../data/navigation';
import { isDeviceActive } from '../../lib/home';
import { useAppearanceStore } from '../../store/useAppearanceStore';
import { useHomeStore } from '../../store/useHomeStore';
import { Brand } from './Brand';

/** 桌面端左侧导航（<lg 隐藏，由 MobileNav 接管） */
export function Sidebar() {
  const page = useHomeStore((state) => state.page);
  const setPage = useHomeStore((state) => state.setPage);
  const devices = useHomeStore((state) => state.devices);
  const openAppearance = useAppearanceStore((state) => state.openPanel);

  const total = devices.length;
  const activeCount = devices.filter(isDeviceActive).length;
  const progress = total > 0 ? (activeCount / total) * 100 : 0;

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[268px] p-4 lg:block xl:p-5">
      <div className="glass glass-raised flex h-full flex-col overflow-hidden p-4" style={{ borderRadius: 26 }}>
        {/* 顶部柔光装饰 */}
        <div
          className="pointer-events-none absolute -top-24 -left-16 h-56 w-56 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(var(--rgb-accent-amber),0.05) 0%, transparent 68%)',
          }}
        />

        <div className="relative px-2 pt-2 pb-6">
          <Brand />
        </div>

        <p className="px-3 pb-2 text-[10px] font-medium tracking-[0.24em] text-slate-400 uppercase">
          导航
        </p>
        <nav className="relative flex flex-col gap-1.5" aria-label="主导航">
          {NAV_ITEMS.map((item) => {
            const active = page === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPage(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`group relative flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left text-sm transition-colors duration-200 ${
                  active
                    ? 'text-white'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active-bg"
                    className="absolute inset-0 rounded-2xl border border-white/10"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(var(--rgb-accent-amber),0.16) 0%, rgba(var(--rgb-accent-clay),0.14) 100%)',
                      boxShadow:
                        'inset 0 1px 0 rgba(255,255,255,0.08), 0 12px 30px -18px rgba(var(--rgb-accent-amber),0.7)',
                    }}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                {active && (
                  <motion.span
                    layoutId="sidebar-active-bar"
                    className="absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-full bg-linear-to-b from-[var(--accent-amber)] to-[var(--accent-clay)]"
                    style={{ boxShadow: '0 0 12px rgba(var(--rgb-accent-amber),0.8)' }}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}

                <Icon
                  size={18}
                  strokeWidth={2}
                  className={`relative transition-colors ${
                    active ? 'text-cyan-300' : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                />
                <span className="relative flex-1 font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* 「外观」入口：打开背景 DIY 设置面板 */}
        <button
          type="button"
          data-appearance-open="sidebar"
          onClick={openAppearance}
          aria-label="外观设置"
          className="group relative mt-2.5 flex w-full items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-3 text-left text-sm text-slate-300 transition-colors duration-200 hover:border-[rgba(var(--rgb-accent-amber),0.32)] hover:bg-white/[0.06] hover:text-white"
        >
          <Palette
            size={18}
            strokeWidth={2}
            className="shrink-0 text-[var(--accent-honey)] transition-colors group-hover:text-[var(--accent-amber)]"
          />
          <span className="flex-1 font-medium">外观</span>
          <span className="text-[10px] tracking-[0.14em] text-slate-500 uppercase">DIY</span>
        </button>

        {/* 中部氛围装饰（窗口足够高时显示） */}
        <div className="sidebar-ambient pointer-events-none relative my-auto flex-col items-center justify-center py-6">
          <div className="relative grid h-36 w-36 place-items-center">
            <span className="absolute inset-0 rounded-full border border-cyan-300/10" />
            <span className="absolute inset-[18px] rounded-full border border-indigo-300/15" />
            <span className="absolute inset-[36px] rounded-full border border-white/10" />
            <span className="aura-ripple absolute inset-0 rounded-full border border-cyan-300/25" />
            <span className="relative h-9 w-9 rounded-full bg-linear-to-br from-[var(--accent-amber)] to-[var(--accent-clay)] shadow-[0_0_32px_rgba(var(--rgb-accent-amber),0.55)]">
              <span className="absolute inset-[13px] rounded-full bg-[var(--ink)]/85" />
            </span>
          </div>
          <p className="mt-4 text-[10px] tracking-[0.28em] text-slate-500 uppercase">
            Sense · Every Moment
          </p>
          <p className="mt-1.5 text-[11px] text-slate-600">感知全屋的每一次呼吸</p>
        </div>

        <div className="relative mt-auto space-y-3">
          {/* 全屋状态小卡 */}
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
            <div
              className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(var(--rgb-accent-clay),0.14) 0%, transparent 68%)',
              }}
            />
            <div className="relative flex items-center justify-between">
              <span className="text-xs text-slate-400">活跃设备</span>
              <span className="flex items-center gap-1.5 text-[11px] text-cyan-300">
                <span className="live-dot" />
                实时
              </span>
            </div>
            <div className="relative mt-2 flex items-baseline gap-1.5">
              <span className="tnum font-mono text-[26px] leading-none font-semibold text-white">
                {activeCount}
              </span>
              <span className="text-xs text-slate-500">/ {total} 台</span>
            </div>
            <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div
                className="h-full rounded-full bg-linear-to-r from-[var(--accent-amber)] to-[var(--accent-clay)]"
                initial={false}
                animate={{ width: `${progress}%` }}
                transition={{ type: 'spring', stiffness: 140, damping: 22 }}
              />
            </div>
            <p className="relative mt-3 text-[11px] leading-relaxed text-slate-500">
              云栖公寓 · 128㎡
              <br />
              全部数据为本地模拟
            </p>
          </div>

          <p className="text-center text-[10px] tracking-[0.16em] text-slate-600 uppercase">
            AURA Console · v0.1
          </p>
        </div>
      </div>
    </aside>
  );
}
