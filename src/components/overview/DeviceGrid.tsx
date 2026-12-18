import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { ROOM_FILTERS, type RoomFilter } from '../../data/devices';
import { isDeviceActive } from '../../lib/home';
import { useHomeStore } from '../../store/useHomeStore';
import { DeviceCard } from '../devices/DeviceCard';

const ROOM_KEYS = ['全部', '客厅', '玄关', '全屋'] as const;

/**
 * 常用设备网格：只展示 featured 的首批 8 台设备（其余房间设备在「房间」页），
 * 支持按房间筛选，过滤时卡片平滑重排。
 */
export function DeviceGrid() {
  const allDevices = useHomeStore((state) => state.devices);
  const devices = useMemo(() => allDevices.filter((device) => device.featured), [allDevices]);
  const [room, setRoom] = useState<RoomFilter>('全部');

  const activeCount = devices.filter(isDeviceActive).length;
  const visible = room === '全部' ? devices : devices.filter((device) => device.room === room);

  const counts = ROOM_FILTERS.reduce<Record<RoomFilter, number>>(
    (acc, item) => {
      acc[item] =
        item === '全部' ? devices.length : devices.filter((device) => device.room === item).length;
      return acc;
    },
    { 全部: 0, 客厅: 0, 玄关: 0, 全屋: 0 },
  );

  return (
    <section aria-labelledby="devices-heading">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="devices-heading"
              className="text-[17px] font-semibold tracking-tight text-white sm:text-lg"
            >
              常用设备
            </h2>
            <span className="tnum rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-400">
              {activeCount} / {devices.length} 活跃
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">轻触开关切换状态，拖动滑杆精细调节</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="按房间筛选设备">
          {ROOM_KEYS.map((item) => {
            const selected = room === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setRoom(item)}
                aria-pressed={selected}
                className={`relative rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                  selected ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="room-filter-active"
                    className="absolute inset-0 rounded-full border border-white/10 bg-linear-to-r from-cyan-400/20 to-indigo-400/20"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative flex items-center gap-1.5">
                  {item}
                  <span
                    className={`tnum font-mono text-[10px] ${
                      selected ? 'text-cyan-200' : 'text-slate-600'
                    }`}
                  >
                    {counts[item]}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {visible.length > 0 ? (
        <motion.div
          layout
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {visible.map((device, index) => (
              <DeviceCard key={device.id} device={device} index={index} />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="glass flex flex-col items-center justify-center rounded-[20px] px-6 py-14 text-center">
          <p className="text-sm text-slate-400">这个筛选条件下暂时没有常用设备</p>
          <p className="mt-1 text-xs text-slate-600">切换到「全部」或前往房间页查看其余设备</p>
        </div>
      )}
    </section>
  );
}
