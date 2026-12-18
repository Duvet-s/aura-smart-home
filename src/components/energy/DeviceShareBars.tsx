import { motion } from 'framer-motion';
import { PlugZap, Wifi } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useMemo } from 'react';
import { getDeviceIcon } from '../../data/devices';
import { BASE_LOAD, devicePower, getDeviceAccent } from '../../lib/home';
import { useHomeStore } from '../../store/useHomeStore';
import type { Accent } from '../../types/home';

interface ShareEntry {
  id: string;
  name: string;
  room: string;
  power: number;
  icon: LucideIcon;
  accent: Accent;
}

const MAX_VISIBLE_ROWS = 8;

const OTHER_ACCENT: Accent = { from: 'var(--warm-muted)', to: 'var(--warm-muted)', rgb: 'var(--rgb-warm-muted)' };
const BASE_ACCENT: Accent = { from: 'var(--accent-amber)', to: 'var(--accent-clay)', rgb: 'var(--rgb-accent-amber)' };

function formatPower(power: number): string {
  return power >= 0.1 ? power.toFixed(2) : power.toFixed(3);
}

/**
 * 各设备用电占比横向条形图：
 * 基于当前设备功率（含基础负载）实时计算，开关任意设备都会立即重排与变化。
 */
export function DeviceShareBars() {
  const devices = useHomeStore((state) => state.devices);

  const { rows, total } = useMemo(() => {
    const entries: ShareEntry[] = devices.map((device) => ({
      id: device.id,
      name: device.name,
      room: device.room,
      power: devicePower(device),
      icon: getDeviceIcon(device),
      accent: getDeviceAccent(device),
    }));

    entries.push({
      id: 'base-load',
      name: '基础负载',
      room: '路由 · 网关待机',
      power: BASE_LOAD,
      icon: Wifi,
      accent: BASE_ACCENT,
    });

    const sorted = entries.filter((entry) => entry.power > 0.0001).sort((a, b) => b.power - a.power);
    const totalPower = sorted.reduce((sum, entry) => sum + entry.power, 0);

    let visible = sorted;
    if (sorted.length > MAX_VISIBLE_ROWS + 1) {
      const head = sorted.slice(0, MAX_VISIBLE_ROWS);
      const rest = sorted.slice(MAX_VISIBLE_ROWS);
      visible = [
        ...head,
        {
          id: 'other-devices',
          name: `其他 ${rest.length} 台设备`,
          room: '合并展示',
          power: rest.reduce((sum, entry) => sum + entry.power, 0),
          icon: PlugZap,
          accent: OTHER_ACCENT,
        },
      ];
    }

    return { rows: visible, total: totalPower };
  }, [devices]);

  return (
    <div>
      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-12 text-center">
          <p className="text-sm text-slate-400">暂无设备用电数据</p>
          <p className="mt-1 text-xs text-slate-600">开启任意设备后，这里会显示实时功率占比</p>
        </div>
      ) : (
      <div className="space-y-3.5" data-energy-share-list>
        {rows.map((row, index) => {
          const Icon = row.icon;
          const pct = total > 0 ? (row.power / total) * 100 : 0;
          const pctLabel = pct >= 10 ? pct.toFixed(0) : pct.toFixed(1);
          const delay = Math.min(index * 0.04, 0.24);

          return (
            <motion.div
              key={row.id}
              layout
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.35,
                delay,
                ease: [0.22, 1, 0.36, 1],
                layout: { type: 'spring', stiffness: 120, damping: 22 },
              }}
              data-energy-share={row.id}
              data-energy-share-pct={pct.toFixed(1)}
              className="flex items-center gap-3"
            >
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border"
                style={{
                  backgroundImage: `linear-gradient(135deg, rgba(${row.accent.rgb},0.22) 0%, rgba(${row.accent.rgb},0.05) 100%)`,
                  borderColor: `rgba(${row.accent.rgb},0.28)`,
                  color: row.accent.from,
                }}
              >
                <Icon size={16} strokeWidth={2.1} />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="min-w-0 truncate text-[13px] leading-none font-medium text-slate-200">
                    {row.name}
                    <span className="ml-1.5 text-[11px] font-normal text-slate-500">{row.room}</span>
                  </p>
                  <p className="tnum shrink-0 font-mono text-[11.5px] leading-none text-slate-300">
                    {formatPower(row.power)} kW
                    <span className="ml-1.5 inline-block w-[44px] text-right text-slate-500">
                      {pctLabel}%
                    </span>
                  </p>
                </div>

                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  <motion.div
                    className="h-full rounded-full"
                    initial={false}
                    animate={{ width: `${Math.max(pct, 1.5)}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 22 }}
                    style={{
                      backgroundImage: `linear-gradient(90deg, ${row.accent.from}, ${row.accent.to})`,
                      boxShadow: `0 0 12px rgba(${row.accent.rgb},0.5)`,
                    }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
      )}

      <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
        <span className="tnum font-mono text-slate-400">合计 {total.toFixed(2)} kW</span>
        <span>· 按当前即时功率估算，开关设备后占比实时重排</span>
      </p>
    </div>
  );
}
