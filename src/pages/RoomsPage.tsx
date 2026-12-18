import { AnimatePresence, motion } from 'framer-motion';
import { Droplets, MapPin, Power, Thermometer } from 'lucide-react';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { DeviceCard } from '../components/devices/DeviceCard';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { ROOMS } from '../data/rooms';
import { isDeviceActive } from '../lib/home';
import { useHomeStore } from '../store/useHomeStore';

interface RoomStatProps {
  stat: 'temp' | 'humidity' | 'active';
  icon: ReactNode;
  iconColor: string;
  label: string;
  children: ReactNode;
}

function RoomStat({ stat, icon, iconColor, label, children }: RoomStatProps) {
  return (
    <div
      data-room-stat={stat}
      className="min-w-0 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3 py-3 sm:px-4"
    >
      <p className="flex items-center gap-1.5 text-[11px] whitespace-nowrap text-slate-500">
        <span style={{ color: iconColor }}>{icon}</span>
        {label}
      </p>
      <div className="mt-2 flex items-baseline gap-1">{children}</div>
    </div>
  );
}

/**
 * 房间页：五个房间标签 + 当前房间环境头部（温度 / 湿度 / 开启中设备数）+ 房间设备网格。
 * 设备与房间环境全部读取同一个 Zustand store，与总览、场景页实时同步。
 */
export function RoomsPage() {
  const devices = useHomeStore((state) => state.devices);
  const selectedRoom = useHomeStore((state) => state.selectedRoom);
  const setSelectedRoom = useHomeStore((state) => state.setSelectedRoom);
  const roomMetrics = useHomeStore((state) => state.roomMetrics);

  const room = ROOMS.find((item) => item.id === selectedRoom) ?? ROOMS[0];
  const RoomIcon = room.icon;
  const roomDevices = devices.filter((device) => device.room === room.name);
  const activeCount = roomDevices.filter(isDeviceActive).length;
  const totalRoomDevices = devices.filter((device) =>
    ROOMS.some((item) => item.name === device.room),
  ).length;
  const climate = roomMetrics[room.id];

  // 房间标签的方向键导航（WAI-ARIA Tabs 模式：左右方向键循环切换，Home / End 跳到首尾）
  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const navigationKeys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!navigationKeys.includes(event.key)) return;
    event.preventDefault();

    const currentIndex = ROOMS.findIndex((item) => item.id === room.id);
    let nextIndex = currentIndex;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % ROOMS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + ROOMS.length) % ROOMS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else nextIndex = ROOMS.length - 1;

    const nextRoom = ROOMS[nextIndex];
    setSelectedRoom(nextRoom.id);
    event.currentTarget
      .querySelector<HTMLButtonElement>(`[data-room-tab="${nextRoom.id}"]`)
      ?.focus();
  };

  return (
    <motion.div
      key="rooms"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6 lg:space-y-8"
    >
      {/* 页头 */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-medium tracking-[0.24em] text-cyan-200 uppercase">
            <span className="h-1 w-1 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(var(--rgb-accent-amber),0.9)]" />
            Rooms · 空间管理
          </p>
          <h1 className="mt-2.5 text-[26px] leading-tight font-semibold tracking-tight text-white sm:text-[32px]">
            房间
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            五个空间 · {totalRoomDevices} 台设备 · 环境数据每 3 秒刷新
          </p>
        </div>

        <span className="glass-chip flex items-center gap-2 self-start rounded-full px-3.5 py-2 text-[11px] whitespace-nowrap text-slate-400 sm:self-auto">
          <span className="live-dot text-emerald-300" />
          与总览、场景页实时同步
        </span>
      </header>

      {/* 房间切换标签 */}
      <div
        role="tablist"
        aria-label="房间切换"
        onKeyDown={handleTabKeyDown}
        className="glass no-scrollbar flex gap-1.5 overflow-x-auto rounded-[20px] p-1.5"
      >
        {ROOMS.map((item) => {
          const Icon = item.icon;
          const active = item.id === room.id;
          const count = devices.filter((device) => device.room === item.name).length;

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`room-tab-${item.id}`}
              aria-selected={active}
              aria-controls={`room-panel-${item.id}`}
              tabIndex={active ? 0 : -1}
              data-room-tab={item.id}
              onClick={() => setSelectedRoom(item.id)}
              className={`relative flex shrink-0 items-center gap-2.5 rounded-[14px] px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
                active ? 'text-white' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="room-tab-active"
                  className="absolute inset-0 rounded-[14px] border"
                  style={{
                    backgroundImage: `linear-gradient(135deg, rgba(${item.rgb},0.22) 0%, rgba(var(--rgb-accent-clay),0.12) 100%)`,
                    borderColor: `rgba(${item.rgb},0.32)`,
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 12px 28px -18px rgba(${item.rgb},0.8)`,
                  }}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <Icon
                size={16}
                strokeWidth={2}
                className="relative"
                style={{ color: active ? item.to : undefined }}
              />
              <span className="relative">{item.name}</span>
              <span
                className={`tnum relative rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                  active ? 'bg-white/10 text-slate-200' : 'bg-white/[0.05] text-slate-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 当前房间：头部 + 设备网格 */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={room.id}
          role="tabpanel"
          id={`room-panel-${room.id}`}
          aria-labelledby={`room-tab-${room.id}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6"
        >
          {/* 房间头部 */}
          <section
            className="glass glass-glow p-5 sm:p-6"
            data-room-header={room.id}
            style={{ '--glow-rgb': room.rgb } as CSSProperties}
          >
            <div className="relative z-10 flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-center gap-4">
                <span
                  className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border"
                  style={{
                    backgroundImage: `linear-gradient(135deg, rgba(${room.rgb},0.26) 0%, rgba(${room.rgb},0.06) 100%)`,
                    borderColor: `rgba(${room.rgb},0.32)`,
                    color: room.from,
                    boxShadow: `0 0 34px -10px rgba(${room.rgb},0.65)`,
                  }}
                >
                  <RoomIcon size={25} strokeWidth={1.9} />
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[11px] tracking-[0.18em] text-slate-500 uppercase">
                    <MapPin size={11} />
                    Room · {room.tagline}
                  </p>
                  <h2
                    className="mt-1.5 text-[24px] leading-tight font-semibold tracking-tight text-white"
                    data-room-title
                  >
                    {room.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {roomDevices.length} 台设备 · 点击设备卡片查看完整控制
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 xl:min-w-[420px]">
                <RoomStat
                  stat="temp"
                  icon={<Thermometer size={12} strokeWidth={2.2} />}
                  iconColor="var(--accent-amber)"
                  label="房间温度"
                >
                  <AnimatedNumber
                    value={climate.temperature}
                    decimals={1}
                    className="tnum font-mono text-[22px] leading-none font-semibold tracking-tight text-white sm:text-[24px]"
                  />
                  <span className="text-[11px] font-medium text-slate-400 sm:text-xs">°C</span>
                </RoomStat>

                <RoomStat
                  stat="humidity"
                  icon={<Droplets size={12} strokeWidth={2.2} />}
                  iconColor="var(--accent-clay)"
                  label="房间湿度"
                >
                  <AnimatedNumber
                    value={climate.humidity}
                    className="tnum font-mono text-[22px] leading-none font-semibold tracking-tight text-white sm:text-[24px]"
                  />
                  <span className="text-[11px] font-medium text-slate-400 sm:text-xs">%</span>
                </RoomStat>

                <RoomStat
                  stat="active"
                  icon={<Power size={12} strokeWidth={2.2} />}
                  iconColor={room.to}
                  label="开启中设备"
                >
                  <AnimatedNumber
                    value={activeCount}
                    className="tnum font-mono text-[22px] leading-none font-semibold tracking-tight text-white sm:text-[24px]"
                  />
                  <span className="text-[11px] font-medium whitespace-nowrap text-slate-400 sm:text-xs">
                    / {roomDevices.length} 台
                  </span>
                </RoomStat>
              </div>
            </div>
          </section>

          {/* 房间设备网格 */}
          <section aria-label={`${room.name}设备`}>
            <div className="mb-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-[17px] font-semibold tracking-tight text-white sm:text-lg">
                  房间设备
                </h3>
                <span className="tnum rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-400">
                  {activeCount} / {roomDevices.length} 活跃
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                开关与滑杆直接生效，点击卡片可打开设备详情进行完整控制
              </p>
            </div>

            {roomDevices.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {roomDevices.map((device, index) => (
                  <DeviceCard key={device.id} device={device} index={index} />
                ))}
              </div>
            ) : (
              <div className="glass flex flex-col items-center justify-center rounded-[20px] px-6 py-14 text-center">
                <p className="text-sm text-slate-400">这个房间还没有接入设备</p>
                <p className="mt-1 text-xs text-slate-600">后续可在房间设置中添加设备</p>
              </div>
            )}
          </section>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
