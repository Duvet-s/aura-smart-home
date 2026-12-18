import { motion } from 'framer-motion';
import { Droplets, Leaf, Thermometer, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CSSProperties } from 'react';
import {
  computePower,
  derivePm25,
  getAqiLevel,
  isDeviceActive,
} from '../../lib/home';
import { useHomeStore } from '../../store/useHomeStore';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { Sparkline } from '../ui/Sparkline';

interface MetricCard {
  key: string;
  label: string;
  icon: LucideIcon;
  value: number;
  decimals: number;
  unit: string;
  accent: string;
  /** 徽章文字色：在着色彩色胶囊上使用更亮的同色系 */
  badgeColor: string;
  rgb: string;
  data: number[];
  note: string;
  badge: string;
  live?: boolean;
}

/** 全屋状态概览：温度、湿度、空气质量、用电功率，数值每 3 秒平滑更新 */
export function StatusOverview() {
  const metrics = useHomeStore((state) => state.metrics);
  const devices = useHomeStore((state) => state.devices);

  const power = computePower(devices, metrics.powerJitter);
  const activeCount = devices.filter(isDeviceActive).length;
  const level = getAqiLevel(metrics.aqi);

  const cards: MetricCard[] = [
    {
      key: 'temperature',
      label: '室内温度',
      icon: Thermometer,
      value: metrics.temperature,
      decimals: 1,
      unit: '°C',
      accent: 'var(--accent-amber)',
      badgeColor: 'var(--tag-amber)',
      rgb: 'var(--rgb-accent-amber)',
      data: metrics.history.temperature,
      note: '舒适区间 20–26°C',
      badge: metrics.temperature >= 20 && metrics.temperature <= 26 ? '舒适' : '偏离',
    },
    {
      key: 'humidity',
      label: '室内湿度',
      icon: Droplets,
      value: metrics.humidity,
      decimals: 0,
      unit: '%',
      accent: 'var(--accent-mist)',
      badgeColor: 'var(--tag-mist)',
      rgb: 'var(--rgb-accent-mist)',
      data: metrics.history.humidity,
      note: '理想湿度 40–60%',
      badge: metrics.humidity >= 40 && metrics.humidity <= 60 ? '干爽' : '需调节',
    },
    {
      key: 'aqi',
      label: '空气质量',
      icon: Leaf,
      value: metrics.aqi,
      decimals: 0,
      unit: 'AQI',
      accent: level.color,
      badgeColor: level.tag,
      rgb: level.rgb,
      data: metrics.history.aqi,
      note: `PM2.5 ${derivePm25(metrics.aqi)} μg/m³`,
      badge: level.label,
    },
    {
      key: 'power',
      label: '用电功率',
      icon: Zap,
      value: power,
      decimals: 2,
      unit: 'kW',
      accent: 'var(--accent-clay)',
      badgeColor: 'var(--tag-clay)',
      rgb: 'var(--rgb-accent-clay)',
      data: metrics.history.power,
      note: `${activeCount} 台设备活跃 · 每 3 秒刷新`,
      badge: '实时',
      live: true,
    },
  ];

  return (
    <section
      aria-label="全屋状态概览"
      className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
    >
      {cards.map((card, index) => {
        const Icon = card.icon;

        return (
          <motion.article
            key={card.key}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06 * index, ease: [0.22, 1, 0.36, 1] }}
            className="glass glass-glow p-4 sm:p-5"
            data-metric={card.key}
            style={{ '--glow-rgb': card.rgb } as CSSProperties}
          >
            <div className="relative z-10">
              <div className="flex items-start justify-between gap-1.5 sm:gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-3">
                  <span
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-[9px] border sm:h-10 sm:w-10 sm:rounded-[14px]"
                    style={{
                      backgroundImage: `linear-gradient(135deg, rgba(${card.rgb},0.22) 0%, rgba(${card.rgb},0.05) 100%)`,
                      borderColor: `rgba(${card.rgb},0.26)`,
                      color: card.accent,
                      boxShadow: `0 0 24px -8px rgba(${card.rgb},0.6)`,
                    }}
                  >
                    <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={2} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium text-slate-200 sm:text-[13px]">
                      {card.label}
                    </p>
                    <p className="mt-0.5 hidden truncate text-[11px] text-slate-500 sm:block">
                      {card.note}
                    </p>
                  </div>
                </div>

                <span
                  className="flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px] font-medium sm:gap-1.5 sm:px-2 sm:text-[10px]"
                  style={{
                    borderColor: `rgba(${card.rgb},0.22)`,
                    backgroundColor: `rgba(${card.rgb},0.1)`,
                    color: card.badgeColor,
                  }}
                >
                  {card.live && (
                    <span className="hidden sm:inline-flex">
                      <span className="live-dot scale-75" />
                    </span>
                  )}
                  <span className="max-w-[58px] truncate sm:max-w-none">{card.badge}</span>
                </span>
              </div>

              <div className="mt-4 flex items-end justify-between gap-3 sm:mt-5 sm:gap-4">
                <div className="flex items-baseline gap-1 sm:gap-1.5">
                  <AnimatedNumber
                    value={card.value}
                    decimals={card.decimals}
                    className="tnum font-mono text-[25px] leading-none font-semibold tracking-tight text-white sm:text-[32px] xl:text-[34px]"
                  />
                  <span className="text-[11px] font-medium text-slate-400 sm:text-[13px]">
                    {card.unit}
                  </span>
                </div>
                <Sparkline
                  data={card.data}
                  rgb={card.rgb}
                  id={card.key}
                  className="hidden h-9 w-[88px] shrink-0 sm:block sm:w-[104px]"
                />
              </div>
            </div>
          </motion.article>
        );
      })}
    </section>
  );
}
