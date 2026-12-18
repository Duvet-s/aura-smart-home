import { motion } from 'framer-motion';
import { CircleDollarSign, Lightbulb, TrendingDown, TrendingUp, Zap } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useMemo } from 'react';
import { DeviceShareBars } from '../components/energy/DeviceShareBars';
import { PowerChart } from '../components/energy/PowerChart';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { ELECTRICITY_PRICE, ENERGY_STATS, ENERGY_TIPS } from '../data/energy';
import { usePowerSampling } from '../hooks/usePowerSampling';
import { computePower, isDeviceActive } from '../lib/home';
import { useHomeStore } from '../store/useHomeStore';

/**
 * 能耗页：
 * 1. 实时功率曲线（纯 SVG 手绘，每 2 秒追加采样点，与设备开关联动）
 * 2. 今日 / 本周 / 本月用电统计与各设备用电占比横向条形图
 * 3. 节能建议卡片
 */
export function EnergyPage() {
  usePowerSampling();

  const devices = useHomeStore((state) => state.devices);
  const metrics = useHomeStore((state) => state.metrics);
  const powerSeries = useHomeStore((state) => state.powerSeries);

  const currentPower = computePower(devices, metrics.powerJitter);
  const activeCount = devices.filter(isDeviceActive).length;

  const windowStats = useMemo(() => {
    if (powerSeries.length === 0) return { max: 0, min: 0, avg: 0 };
    const max = Math.max(...powerSeries);
    const min = Math.min(...powerSeries);
    const avg = powerSeries.reduce((sum, value) => sum + value, 0) / powerSeries.length;
    return { max, min, avg };
  }, [powerSeries]);

  return (
    <motion.div
      key="energy"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6 lg:space-y-8"
    >
      {/* 页头 */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-medium tracking-[0.24em] text-amber-200 uppercase">
            <span className="h-1 w-1 rounded-full bg-amber-300 shadow-[0_0_10px_rgba(var(--rgb-accent-amber),0.9)]" />
            Energy · 能源管理
          </p>
          <h1 className="mt-2.5 text-[26px] leading-tight font-semibold tracking-tight text-white sm:text-[32px]">
            能耗
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            实时功率、用电统计与节能建议 · 每 2 秒追加一个采样点
          </p>
        </div>

        <span className="glass-chip flex items-center gap-2 self-start rounded-full px-3.5 py-2 text-[11px] whitespace-nowrap text-slate-400 sm:self-auto">
          <span className="live-dot text-amber-300" />
          实时采样中 · 2s
        </span>
      </header>

      {/* 实时功率曲线 */}
      <section
        className="glass glass-glow p-5 sm:p-6"
        data-energy-chart-card
        style={{ '--glow-rgb': 'var(--rgb-accent-amber)' } as CSSProperties}
      >
        <div className="relative z-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] tracking-[0.18em] text-slate-500 uppercase">
                Real-time Power · 实时功率
              </p>
              <div className="mt-2.5 flex flex-wrap items-end gap-x-3 gap-y-2">
                <div
                  className="flex items-baseline gap-1.5"
                  data-power-current={currentPower.toFixed(3)}
                >
                  <AnimatedNumber
                    value={currentPower}
                    decimals={2}
                    className="tnum font-mono text-[34px] leading-none font-semibold tracking-tight text-white sm:text-[40px]"
                  />
                  <span className="text-sm font-medium text-amber-200">kW</span>
                </div>
                <span
                  data-power-active-count={activeCount}
                  className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] leading-none text-slate-300"
                >
                  <Zap size={12} strokeWidth={2.2} className="text-amber-300" />
                  {activeCount} 台设备开启中
                </span>
                <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] leading-none text-slate-300">
                  <span className="live-dot scale-90 text-amber-300" />
                  每 2 秒采样
                </span>
              </div>
              <p className="mt-2.5 text-xs text-slate-500">
                开启的设备越多功率越高 · 切换设备开关后，数值立即变化、曲线在下一个采样点反映
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:min-w-[330px]">
              {[
                { label: '窗口最高', value: windowStats.max },
                { label: '窗口最低', value: windowStats.min },
                { label: '窗口均值', value: windowStats.avg },
              ].map((item) => (
                <div
                  key={item.label}
                  className="min-w-0 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3 py-3"
                >
                  <p className="text-[11px] whitespace-nowrap text-slate-500">{item.label}</p>
                  <p className="tnum mt-2 flex items-baseline gap-1 font-mono text-[18px] leading-none font-semibold text-slate-100 sm:text-[20px]">
                    {item.value.toFixed(2)}
                    <span className="text-[10px] font-medium text-slate-500">kW</span>
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <PowerChart series={powerSeries} />
          </div>
        </div>
      </section>

      {/* 今日 / 本周 / 本月用电统计 */}
      <section aria-label="用电统计" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {ENERGY_STATS.map((stat, index) => {
          const Icon = stat.icon;
          const cost = stat.value * ELECTRICITY_PRICE;
          const down = stat.delta < 0;

          return (
            <motion.article
              key={stat.id}
              data-energy-stat={stat.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 * index, ease: [0.22, 1, 0.36, 1] }}
              className="glass glass-glow p-4 sm:p-5"
              style={{ '--glow-rgb': stat.rgb } as CSSProperties}
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px] border"
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${stat.from}38 0%, ${stat.to}12 100%)`,
                        borderColor: `rgba(${stat.rgb},0.28)`,
                        color: stat.from,
                        boxShadow: `0 0 24px -8px rgba(${stat.rgb},0.6)`,
                      }}
                    >
                      <Icon size={18} strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-slate-200">
                        {stat.label}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {stat.sublabel}
                      </p>
                    </div>
                  </div>

                  <span
                    className="tnum inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[10px] leading-none font-medium"
                    style={
                      down
                        ? {
                            borderColor: 'rgba(var(--rgb-success),0.3)',
                            backgroundColor: 'rgba(var(--rgb-success),0.1)',
                            color: 'var(--tag-success)',
                          }
                        : {
                            borderColor: 'rgba(var(--rgb-accent-amber),0.3)',
                            backgroundColor: 'rgba(var(--rgb-accent-amber),0.1)',
                            color: 'var(--tag-amber)',
                          }
                    }
                  >
                    {down ? (
                      <TrendingDown size={11} strokeWidth={2.3} />
                    ) : (
                      <TrendingUp size={11} strokeWidth={2.3} />
                    )}
                    {Math.abs(stat.delta).toFixed(1)}%
                  </span>
                </div>

                <div className="mt-4 flex items-end justify-between gap-2">
                  <div className="flex items-baseline gap-1.5">
                    <AnimatedNumber
                      value={stat.value}
                      decimals={stat.decimals}
                      className="tnum font-mono text-[28px] leading-none font-semibold tracking-tight text-white sm:text-[30px]"
                    />
                    <span className="text-xs font-medium text-slate-400">kWh</span>
                  </div>
                </div>

                <p className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-slate-500">
                  <span className="tnum inline-flex items-center gap-1">
                    <CircleDollarSign size={12} strokeWidth={2} />
                    预估电费 ¥{cost.toFixed(2)}
                  </span>
                  <span>· {stat.compare}</span>
                </p>
              </div>
            </motion.article>
          );
        })}
      </section>

      {/* 设备用电占比 + 节能建议 */}
      <div className="grid gap-4 xl:grid-cols-5 xl:gap-6">
        {/* 各设备用电占比横向条形图 */}
        <section className="glass p-5 sm:p-6 xl:col-span-3" data-energy-share-card>
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-[17px] leading-tight font-semibold tracking-tight text-white sm:text-lg">
                  各设备用电占比
                </h3>
                <span className="tnum rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-400">
                  当前即时功率
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                取当前功率排名前 8 的设备（其余合并为「其他」），开启的设备会明显前移
              </p>
            </div>
          </div>

          <DeviceShareBars />
        </section>

        {/* 节能建议 */}
        <section className="glass p-5 sm:p-6 xl:col-span-2" data-energy-tips>
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-[17px] leading-tight font-semibold tracking-tight text-white sm:text-lg">
                  节能建议
                </h3>
                <span className="tnum rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-400">
                  {ENERGY_TIPS.length} 条
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                根据当前用电习惯生成的模拟建议
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {ENERGY_TIPS.map((tip, index) => {
              const Icon = tip.icon;

              return (
                <motion.div
                  key={tip.id}
                  data-energy-tip={tip.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: 0.08 + index * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3.5 transition-colors duration-200 hover:border-white/[0.12] hover:bg-white/[0.05]"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-[14px] border"
                      style={{
                        backgroundImage: `linear-gradient(135deg, rgba(${tip.rgb},0.22) 0%, rgba(${tip.rgb},0.05) 100%)`,
                        borderColor: `rgba(${tip.rgb},0.28)`,
                        color: tip.color,
                      }}
                    >
                      <Icon size={18} strokeWidth={2} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                        <p className="text-[13px] leading-tight font-semibold text-white">
                          {tip.title}
                        </p>
                        <span
                          className="rounded-full border px-1.5 py-0.5 text-[10px] leading-none"
                          style={{
                            borderColor: `rgba(${tip.rgb},0.28)`,
                            backgroundColor: `rgba(${tip.rgb},0.09)`,
                            color: tip.color,
                          }}
                        >
                          {tip.tag}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[12px] leading-relaxed text-slate-400">
                        {tip.description}
                      </p>
                      <p
                        className="mt-2 flex items-center gap-1.5 text-[11px] leading-none font-medium"
                        style={{ color: tip.color }}
                      >
                        <Lightbulb size={12} strokeWidth={2.2} />
                        {tip.saving}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>
    </motion.div>
  );
}
