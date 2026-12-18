import { CloudSun, Droplets, Leaf, ShieldCheck, Thermometer } from 'lucide-react';
import type { ReactNode } from 'react';
import { useClock } from '../../hooks/useClock';
import { getAqiLevel } from '../../lib/home';
import { useHomeStore } from '../../store/useHomeStore';

interface ChipProps {
  icon: ReactNode;
  iconColor: string;
  iconBg: string;
  label: string;
  children: ReactNode;
  /** 桌面端 1024–1279px 下隐藏图标并收紧间距，保证四枚状态胶囊完整显示 */
  compact?: boolean;
}

function Chip({ icon, iconColor, iconBg, label, children, compact = false }: ChipProps) {
  return (
    <div
      className={`glass-chip flex min-w-0 shrink-0 items-center rounded-2xl px-3 py-2 ${
        compact ? 'gap-0 xl:gap-2.5' : 'gap-2.5'
      }`}
    >
      <span
        className={`${compact ? 'hidden xl:grid' : 'grid'} h-7 w-7 shrink-0 place-items-center rounded-[10px]`}
        style={{ backgroundColor: iconBg, color: iconColor }}
      >
        {icon}
      </span>
      <div className="leading-none">
        <p className="text-[10px] whitespace-nowrap text-slate-500">{label}</p>
        <p className="tnum mt-1 flex items-baseline gap-1.5 font-mono text-[12px] font-medium whitespace-nowrap text-slate-100">
          {children}
        </p>
      </div>
    </div>
  );
}

/** 室内温湿度 / 室外温湿度 / 空气质量 / 安防状态 状态胶囊（桌面与移动端共用） */
function StatusChips({ compact = false }: { compact?: boolean }) {
  const metrics = useHomeStore((state) => state.metrics);
  const securityArmed = useHomeStore((state) => state.securityArmed);
  const level = getAqiLevel(metrics.aqi);

  return (
    <>
      <Chip
        compact={compact}
        icon={<Thermometer size={14} strokeWidth={2.2} />}
        iconColor="var(--accent-amber)"
        iconBg="rgba(var(--rgb-accent-amber),0.12)"
        label="室内"
      >
        <span>{metrics.temperature.toFixed(1)}°C</span>
        <span className="text-slate-600">/</span>
        <span className="text-slate-400">
          <Droplets size={11} className="mr-0.5 inline-block align-[-1px] text-indigo-300" />
          {metrics.humidity}%
        </span>
      </Chip>

      <Chip
        compact={compact}
        icon={<CloudSun size={15} strokeWidth={2.1} />}
        iconColor="var(--accent-mist)"
        iconBg="rgba(var(--rgb-accent-mist),0.12)"
        label="室外 · 多云"
      >
        <span>{metrics.outdoorTemperature.toFixed(1)}°C</span>
        <span className="text-slate-600">/</span>
        <span className="text-slate-400">{metrics.outdoorHumidity}%</span>
      </Chip>

      <Chip
        compact={compact}
        icon={<Leaf size={14} strokeWidth={2.2} />}
        iconColor={level.color}
        iconBg={`rgba(${level.rgb},0.12)`}
        label="空气质量"
      >
        <span style={{ color: level.tag }}>{level.label}</span>
        <span className="text-slate-600">/</span>
        <span className="text-slate-300">AQI {metrics.aqi}</span>
      </Chip>

      <Chip
        compact={compact}
        icon={<ShieldCheck size={14} strokeWidth={2.2} />}
        iconColor={securityArmed ? 'var(--accent-amber)' : 'var(--warm-muted)'}
        iconBg={securityArmed ? 'rgba(var(--rgb-accent-amber),0.12)' : 'rgba(var(--rgb-warm-muted),0.12)'}
        label="安防"
      >
        <span
          data-security-status={securityArmed ? 'armed' : 'disarmed'}
          style={{ color: securityArmed ? 'var(--accent-honey)' : 'var(--warm-gray)' }}
        >
          {securityArmed ? '布防中' : '已撤防'}
        </span>
      </Chip>
    </>
  );
}

/**
 * 顶部状态栏：
 * - 桌面端（lg+）：吸顶的玻璃条，左侧时间日期，右侧环境状态胶囊
 * - 移动端：一条可横向滑动的状态胶囊带（导航在 MobileNav 中）
 */
export function TopBar() {
  const clock = useClock();

  return (
    <>
      <header className="sticky top-0 z-30 hidden lg:block">
        <div className="glass-bar">
          <div className="mx-auto flex h-[76px] w-full max-w-[1480px] items-center justify-between gap-3 px-6 xl:gap-4 xl:px-8">
            <div className="flex shrink-0 items-center gap-4">
              <div className="flex items-baseline font-mono leading-none">
                <span className="tnum text-[26px] font-semibold tracking-tight text-white">
                  {clock.time}
                </span>
                <span className="tnum ml-1.5 text-[12px] font-medium text-slate-500">
                  {clock.seconds}
                </span>
              </div>
              <span className="h-8 w-px bg-white/[0.08]" />
              <div>
                <p className="text-[13px] font-medium text-slate-200">{clock.date}</p>
                <p className="mt-1 text-[11px] text-slate-500">本地时间 · 实时刷新</p>
              </div>
            </div>

            <div className="no-scrollbar flex min-w-0 items-center gap-1.5 overflow-x-auto xl:gap-2">
              <StatusChips compact />
            </div>
          </div>
        </div>
      </header>

      {/* 窄屏：极窄时 2×2 网格排布，sm 以上单行排布 */}
      <div className="no-scrollbar grid grid-cols-2 gap-2 px-4 pt-3 pb-1 sm:flex sm:overflow-x-auto lg:hidden">
        <StatusChips />
      </div>
    </>
  );
}
