import { motion } from 'framer-motion';
import { ChevronRight, MapPin } from 'lucide-react';
import type { CSSProperties, MouseEvent } from 'react';
import { getDeviceIcon } from '../../data/devices';
import { getDeviceAccent, getDeviceStatus, isDeviceActive } from '../../lib/home';
import { useHomeStore } from '../../store/useHomeStore';
import type { Device } from '../../types/home';
import { Toggle } from '../ui/Toggle';
import { DeviceControls } from './DeviceControls';

interface DeviceCardProps {
  device: Device;
  index: number;
}

/**
 * 设备卡片：名称 / 房间 / 当前状态 + 右上角开关 + 类型专属控制区。
 * 活跃时卡片边框、图标与光晕透出设备强调色；关闭时保持克制的中性玻璃质感。
 */
export function DeviceCard({ device, index }: DeviceCardProps) {
  const toggleDevice = useHomeStore((state) => state.toggleDevice);
  const openDeviceDetail = useHomeStore((state) => state.openDeviceDetail);

  const accent = getDeviceAccent(device);
  const Icon = getDeviceIcon(device);
  const active = isDeviceActive(device);
  const status = getDeviceStatus(device);
  // 门锁解锁时不是“开启”，但需要用琥珀色提示留意
  const attention = device.type === 'lock' && device.locked === false;
  const highlighted = active || attention;

  let toggleLabel: string;
  if (device.type === 'lock') {
    toggleLabel = device.locked ? `解锁${device.name}` : `上锁${device.name}`;
  } else if (device.type === 'curtain') {
    toggleLabel = active ? `关闭${device.name}` : `打开${device.name}`;
  } else {
    toggleLabel = active ? `关闭${device.name}` : `开启${device.name}`;
  }
  const checked = device.type === 'lock' ? Boolean(device.locked) : active;

  // 点击卡片空白处打开设备详情；点击内部开关、滑杆、选项等交互控件时不触发
  const handleCardClick = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest('button, input, a, select, textarea')) return;
    openDeviceDetail(device.id);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
      transition={{
        duration: 0.42,
        delay: Math.min(index * 0.045, 0.32),
        ease: [0.22, 1, 0.36, 1],
        layout: { type: 'spring', stiffness: 320, damping: 32 },
      }}
      whileHover={{ y: -2 }}
      onClick={handleCardClick}
      className="device-card group flex cursor-pointer flex-col p-5"
      data-active={active}
      data-attention={attention}
      data-device={device.id}
      style={{ '--glow-rgb': accent.rgb } as CSSProperties}
    >
      {/* 顶部：图标 + 名称 / 房间（可打开详情） + 开关 */}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            openDeviceDetail(device.id);
          }}
          aria-label={`查看${device.name}详情`}
          title="查看设备详情"
          className="flex min-w-0 items-center gap-3 rounded-2xl text-left transition-opacity duration-200 hover:opacity-90"
        >
          <span
            className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] border transition-all duration-500"
            style={
              highlighted
                ? {
                    backgroundImage: `linear-gradient(135deg, rgba(${accent.rgb},0.28) 0%, rgba(${accent.rgb},0.08) 100%)`,
                    borderColor: `rgba(${accent.rgb},0.36)`,
                    color: accent.from,
                    boxShadow: `0 0 26px -6px rgba(${accent.rgb},0.6), inset 0 1px 0 rgba(255,255,255,0.12)`,
                  }
                : {
                    backgroundColor: 'rgba(255,255,255,0.035)',
                    borderColor: 'rgba(255,255,255,0.07)',
                    color: 'var(--warm-muted)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)',
                  }
            }
          >
            <Icon size={20} strokeWidth={2} />
          </span>
          <span className="block min-w-0">
            <span className="block truncate text-[15px] leading-tight font-semibold tracking-tight text-white">
              {device.name}
            </span>
            <span className="mt-1.5 flex items-center gap-1 text-[11px] leading-none text-slate-500">
              <MapPin size={11} strokeWidth={2} />
              {device.room}
            </span>
          </span>
        </button>

        <Toggle
          checked={checked}
          onChange={() => toggleDevice(device.id)}
          label={toggleLabel}
          from={accent.from}
          to={accent.to}
          rgb={accent.rgb}
        />
      </div>

      {/* 当前状态 */}
      <div className="relative z-10 mt-3.5 flex items-center gap-2 text-[12.5px]" title={status}>
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          {highlighted && (
            <span
              className="absolute inset-0 animate-ping rounded-full opacity-60"
              style={{ backgroundColor: accent.from }}
            />
          )}
          <span
            className="relative h-1.5 w-1.5 rounded-full transition-colors duration-300"
            style={{
              backgroundColor: highlighted ? accent.from : 'var(--warm-faint)',
              boxShadow: highlighted ? `0 0 10px rgba(${accent.rgb},0.9)` : 'none',
            }}
          />
        </span>
        <span
          data-status={status}
          className={`tnum truncate transition-colors duration-300 ${
            highlighted ? 'text-slate-200' : 'text-slate-500'
          }`}
          style={attention ? { color: 'var(--accent-honey)' } : undefined}
        >
          {status}
        </span>
        <ChevronRight
          size={14}
          strokeWidth={2.2}
          aria-hidden="true"
          className="ml-auto shrink-0 text-slate-600 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-slate-300"
        />
      </div>

      {/* 控制区，底部对齐 */}
      <div className="relative z-10 mt-auto pt-4">
        <div className="border-t border-white/[0.06] pt-4">
          <DeviceControls device={device} accent={accent} />
        </div>
      </div>
    </motion.article>
  );
}
