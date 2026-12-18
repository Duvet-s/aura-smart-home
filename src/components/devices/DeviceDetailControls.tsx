import { motion } from 'framer-motion';
import {
  AudioLines,
  BatteryCharging,
  BatteryMedium,
  Bot,
  Flame,
  Heater,
  Leaf,
  Lightbulb,
  Lock,
  LockOpen,
  Minus,
  MonitorPlay,
  Music2,
  Pause,
  Play,
  Plus,
  Power,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { AC_MODE_OPTIONS, TV_SOURCE_OPTIONS } from '../../data/devices';
import {
  AC_FAN_SPEED_LABEL,
  AC_MODE_LABEL,
  GEAR_LEVEL_LABEL,
  HEATER_LEVEL_LABEL,
  LIGHT_COLOR_TEMP_META,
  PURIFIER_LEVEL_LABEL,
  ROBOT_MODE_LABEL,
  ROBOT_STATE_LABEL,
  TV_SOURCE_LABEL,
  WATER_MODE_LABEL,
  clamp,
  derivePm25,
  formatDuration,
  getAqiLevel,
  getRobotState,
  getRobotStateDescription,
  getSpeakerTracks,
} from '../../lib/home';
import { useHomeStore } from '../../store/useHomeStore';
import type {
  Accent,
  AcFanSpeed,
  Device,
  FridgeMode,
  GearLevel,
  LightColorTemp,
  PurifierLevel,
  RobotMode,
  WaterHeaterMode,
} from '../../types/home';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { AuraSlider } from '../ui/AuraSlider';

export interface DetailControlProps {
  device: Device;
  accent: Accent;
  /** 门锁解锁需要二次确认，由抽屉统一管理确认弹窗 */
  onRequestUnlock: () => void;
}

/* ------------------------------- 共用小组件 ------------------------------- */

function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[20px] border border-white/[0.07] bg-white/[0.025] ${className}`}
    >
      {children}
    </div>
  );
}

function Section({
  title,
  right,
  hint,
  children,
}: {
  title: string;
  right?: ReactNode;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section>
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <h3 className="text-xs font-medium tracking-[0.08em] text-slate-400">{title}</h3>
        {right}
      </div>
      {children}
      {hint && <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">{hint}</p>}
    </section>
  );
}

interface DetailChipProps {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  accent: Accent;
  children: ReactNode;
  ariaLabel?: string;
  className?: string;
}

function DetailChip({
  active,
  disabled,
  onClick,
  accent,
  children,
  ariaLabel,
  className = '',
}: DetailChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      aria-label={ariaLabel}
      className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-[12.5px] font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? 'text-white'
          : 'border-white/[0.07] bg-white/[0.025] text-slate-400 hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-slate-200'
      } ${className}`}
      style={
        active
          ? {
              borderColor: `rgba(${accent.rgb},0.42)`,
              backgroundColor: `rgba(${accent.rgb},0.15)`,
              boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 10px 24px -16px rgba(${accent.rgb},0.9)`,
            }
          : undefined
      }
    >
      {children}
    </button>
  );
}

function StepperButton({
  icon,
  label,
  disabled,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      whileTap={disabled ? undefined : { scale: 0.9 }}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-11 w-11 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-slate-100 transition-colors duration-200 hover:border-white/[0.16] hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/[0.08] disabled:hover:bg-white/[0.04]"
    >
      {icon}
    </motion.button>
  );
}

/* --------------------------------- 灯光 --------------------------------- */

const COLOR_TEMP_ORDER: LightColorTemp[] = ['warm', 'neutral', 'cool'];

function LightDetail({ device, accent }: DetailControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const active = device.isOn;
  const brightness = device.brightness ?? 0;
  const colorTemp = device.colorTemp ?? 'warm';
  const meta = LIGHT_COLOR_TEMP_META[colorTemp];

  return (
    <div className="space-y-6">
      <Panel className="p-5">
        <div className="flex items-center gap-4">
          <div className="relative grid h-24 w-24 shrink-0 place-items-center">
            <motion.div
              className="absolute inset-1 rounded-full blur-2xl"
              initial={false}
              animate={{
                opacity: active ? 0.25 + (brightness / 100) * 0.6 : 0.06,
                backgroundColor: meta.color,
              }}
              transition={{ duration: 0.5 }}
            />
            <motion.span
              className="relative grid h-16 w-16 place-items-center rounded-2xl border"
              style={{
                color: meta.color,
                borderColor: `rgba(${meta.rgb},0.35)`,
                backgroundColor: `rgba(${meta.rgb},0.08)`,
              }}
              initial={false}
              animate={{
                boxShadow: active
                  ? `0 0 ${10 + brightness * 0.3}px rgba(${meta.rgb},${0.25 + brightness * 0.004})`
                  : '0 0 0 rgba(0,0,0,0)',
              }}
            >
              <Lightbulb size={28} strokeWidth={1.9} />
            </motion.span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-500">当前亮度</p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <AnimatedNumber
                value={active ? brightness : 0}
                className="tnum font-mono text-[38px] leading-none font-semibold tracking-tight text-white"
              />
              <span className="text-sm font-medium text-slate-400">%</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {active ? `${meta.label} · ${meta.kelvin}` : '灯光已关闭'}
            </p>
          </div>
        </div>
      </Panel>

      <Section
        title="亮度"
        right={
          <span
            className="tnum font-mono text-[13px] font-medium"
            style={{ color: active ? accent.from : 'var(--warm-muted)' }}
          >
            {brightness}%
          </span>
        }
      >
        <AuraSlider
          value={brightness}
          min={1}
          max={100}
          disabled={!active}
          onChange={(value) => patchDevice(device.id, { brightness: value })}
          accent={accent.from}
          accentTo={accent.to}
          rgb={accent.rgb}
          label="灯光亮度"
          valueText={`${brightness}%`}
        />
        <div className="mt-1 flex items-center justify-between text-[10px] text-slate-600">
          <span>1%</span>
          <span>微光</span>
          <span>温馨</span>
          <span>明亮</span>
          <span>100%</span>
        </div>
      </Section>

      <Section
        title="色温"
        right={
          <span className="text-[11px] text-slate-500">
            {meta.label} · {meta.kelvin}
          </span>
        }
      >
        <div className="grid grid-cols-3 gap-2">
          {COLOR_TEMP_ORDER.map((key) => {
            const item = LIGHT_COLOR_TEMP_META[key];
            const selected = colorTemp === key;
            return (
              <button
                key={key}
                type="button"
                disabled={!active}
                aria-pressed={selected}
                data-color-temp={key}
                onClick={() => patchDevice(device.id, { colorTemp: key })}
                className={`flex flex-col items-center gap-2 rounded-2xl border px-2 py-3.5 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
                  selected
                    ? 'text-white'
                    : 'border-white/[0.07] bg-white/[0.025] text-slate-400 hover:border-white/[0.14] hover:bg-white/[0.05]'
                }`}
                style={
                  selected
                    ? {
                        borderColor: `rgba(${item.rgb},0.45)`,
                        backgroundColor: `rgba(${item.rgb},0.1)`,
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 12px 28px -18px rgba(${item.rgb},0.85)`,
                      }
                    : undefined
                }
              >
                <span
                  className="h-6 w-6 rounded-full border border-white/20"
                  style={{
                    backgroundColor: item.color,
                    boxShadow: selected ? `0 0 16px rgba(${item.rgb},0.85)` : 'none',
                  }}
                />
                <span className="text-[12.5px] font-medium">{item.short}</span>
                <span className="tnum font-mono text-[10.5px] text-slate-500">{item.kelvin}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
          暖光适合放松与睡前，中性光适合日常，冷光适合专注工作。
        </p>
      </Section>
    </div>
  );
}

/* --------------------------------- 空调 --------------------------------- */

const AC_FAN_OPTIONS: { id: AcFanSpeed; label: string }[] = [
  { id: 'auto', label: '自动' },
  { id: 'low', label: '低风' },
  { id: 'medium', label: '中风' },
  { id: 'high', label: '高风' },
];

function AcDetail({ device, accent }: DetailControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const active = device.isOn;
  const temp = device.targetTemp ?? 24;
  const mode = device.acMode ?? 'cool';
  const fanSpeed = device.fanSpeed ?? 'auto';

  const stepTemp = (delta: number) =>
    patchDevice(device.id, { targetTemp: clamp(temp + delta, 16, 30) });

  return (
    <div className="space-y-6">
      <Panel className="p-5 text-center">
        <div
          className="pointer-events-none absolute inset-x-10 top-0 h-24 opacity-70 blur-2xl"
          style={{
            background: `radial-gradient(ellipse at center, rgba(${accent.rgb},0.22), transparent 70%)`,
          }}
        />
        <div className="relative">
          <p className="text-xs text-slate-500">目标温度</p>
          <div className="mt-3 flex items-center justify-center gap-5">
            <StepperButton
              icon={<Minus size={18} strokeWidth={2.4} />}
              label="降低目标温度"
              disabled={!active || temp <= 16}
              onClick={() => stepTemp(-1)}
            />
            <div className="flex min-w-[126px] items-baseline justify-center gap-1.5">
              <AnimatedNumber
                value={temp}
                className="tnum font-mono text-[54px] leading-none font-semibold tracking-tight text-white"
              />
              <span className="text-lg font-medium text-slate-400">°C</span>
            </div>
            <StepperButton
              icon={<Plus size={18} strokeWidth={2.4} />}
              label="升高目标温度"
              disabled={!active || temp >= 30}
              onClick={() => stepTemp(1)}
            />
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {active
              ? `${AC_MODE_LABEL[mode]} · ${AC_FAN_SPEED_LABEL[fanSpeed]} · 16–30°C 可调`
              : '空调已关闭，打开后可调节温度与模式'}
          </p>
        </div>
      </Panel>

      <Section
        title="温度"
        right={
          <span
            className="tnum font-mono text-[13px] font-medium"
            style={{ color: active ? accent.from : 'var(--warm-muted)' }}
          >
            {temp}°C
          </span>
        }
      >
        <AuraSlider
          value={temp}
          min={16}
          max={30}
          disabled={!active}
          onChange={(value) => patchDevice(device.id, { targetTemp: value })}
          accent={accent.from}
          accentTo={accent.to}
          rgb={accent.rgb}
          label="空调目标温度"
          valueText={`${temp}°C`}
        />
        <div className="mt-1 flex justify-between text-[10px] text-slate-600">
          <span>16°C</span>
          <span>22°C</span>
          <span>26°C</span>
          <span>30°C</span>
        </div>
      </Section>

      <Section title="模式">
        <div className="grid grid-cols-3 gap-2">
          {AC_MODE_OPTIONS.map((item) => {
            const ModeIcon = item.icon;
            return (
              <DetailChip
                key={item.id}
                active={mode === item.id}
                disabled={!active}
                accent={accent}
                onClick={() => patchDevice(device.id, { acMode: item.id })}
                ariaLabel={`切换为${item.label}模式`}
              >
                <ModeIcon size={14} strokeWidth={2.2} />
                {item.label}
              </DetailChip>
            );
          })}
        </div>
      </Section>

      <Section
        title="风速"
        right={<span className="text-[11px] text-slate-500">{AC_FAN_SPEED_LABEL[fanSpeed]}</span>}
      >
        <div className="grid grid-cols-4 gap-2">
          {AC_FAN_OPTIONS.map((item) => (
            <DetailChip
              key={item.id}
              active={fanSpeed === item.id}
              disabled={!active}
              accent={accent}
              onClick={() => patchDevice(device.id, { fanSpeed: item.id })}
              ariaLabel={`风速切换为${item.label}`}
            >
              {item.label}
            </DetailChip>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* --------------------------------- 窗帘 --------------------------------- */

const CURTAIN_PRESETS = [
  { label: '全闭', value: 0 },
  { label: '半开', value: 50 },
  { label: '全开', value: 100 },
];

function CurtainDetail({ device, accent }: DetailControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const position = device.position ?? 0;
  const closedHalf = (100 - position) / 2;
  const stateLabel = position >= 100 ? '已全开' : position <= 0 ? '已闭合' : '半开状态';

  return (
    <div className="space-y-6">
      <Panel className="p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">窗帘开合</span>
          <span
            className="text-xs font-medium"
            style={{ color: position > 0 ? accent.from : 'var(--warm-muted)' }}
          >
            {stateLabel}
          </span>
        </div>

        <div
          className="relative mt-3.5 h-36 overflow-hidden rounded-2xl border border-white/10"
          style={{
            background:
              'linear-gradient(180deg, #4A1F10 0%, var(--accent-terracotta) 44%, var(--accent-amber) 72%, var(--accent-honey) 100%)',
          }}
          aria-hidden="true"
        >
          <div className="absolute top-5 right-8 h-9 w-9 rounded-full bg-amber-200/80 shadow-[0_0_28px_rgba(var(--rgb-accent-honey),0.85)] blur-[1px]" />
          <div
            className="absolute inset-x-0 bottom-0 h-1/3"
            style={{ background: 'linear-gradient(180deg, transparent, rgba(var(--rgb-ink-deep),0.5))' }}
          />
          <motion.div
            className="absolute inset-y-0 left-0 border-r border-white/15"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(255,255,255,0.09) 0 2px, transparent 2px 16px), linear-gradient(90deg, var(--accent-terracotta) 0%, var(--accent-clay) 55%, var(--accent-peach) 100%)',
            }}
            initial={false}
            animate={{ width: `${closedHalf}%` }}
            transition={{ type: 'spring', stiffness: 180, damping: 26 }}
          />
          <motion.div
            className="absolute inset-y-0 right-0 border-l border-white/15"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(255,255,255,0.09) 0 2px, transparent 2px 16px), linear-gradient(270deg, var(--accent-terracotta) 0%, var(--accent-clay) 55%, var(--accent-peach) 100%)',
            }}
            initial={false}
            animate={{ width: `${closedHalf}%` }}
            transition={{ type: 'spring', stiffness: 180, damping: 26 }}
          />
          <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/10" />
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div className="flex items-baseline gap-1.5">
            <AnimatedNumber
              value={position}
              className="tnum font-mono text-[36px] leading-none font-semibold tracking-tight text-white"
            />
            <span className="text-sm font-medium text-slate-400">%</span>
          </div>
          <span className="text-right text-xs text-slate-500">开合度 0–100%</span>
        </div>
      </Panel>

      <Section
        title="开合度"
        right={
          <span
            className="tnum font-mono text-[13px] font-medium"
            style={{ color: position > 0 ? accent.from : 'var(--warm-muted)' }}
          >
            {position}%
          </span>
        }
      >
        <AuraSlider
          value={position}
          min={0}
          max={100}
          onChange={(value) => patchDevice(device.id, { position: value })}
          accent={accent.from}
          accentTo={accent.to}
          rgb={accent.rgb}
          label="窗帘开合度"
          valueText={`${position}%`}
        />
        <div className="mt-3 grid grid-cols-3 gap-2">
          {CURTAIN_PRESETS.map((preset) => (
            <DetailChip
              key={preset.value}
              active={position === preset.value}
              accent={accent}
              onClick={() => patchDevice(device.id, { position: preset.value })}
            >
              {preset.label} · {preset.value}%
            </DetailChip>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* --------------------------------- 音响 --------------------------------- */

function SpeakerDetail({ device, accent }: DetailControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const toggleDevice = useHomeStore((state) => state.toggleDevice);
  const playing = device.isOn;
  const volume = device.volume ?? 0;
  const tracks = getSpeakerTracks(device);
  const duration = Math.max(1, device.trackDuration ?? 180);
  const progress = device.trackProgress ?? 0;
  const progressPct = Math.min(100, (progress / duration) * 100);
  const currentIndex = Math.max(
    0,
    tracks.findIndex((track) => track.title === device.track),
  );

  const switchTrack = (offset: number) => {
    const next = tracks[(currentIndex + offset + tracks.length) % tracks.length];
    patchDevice(device.id, {
      track: next.title,
      trackDuration: next.duration,
      trackProgress: 0,
      isOn: true,
    });
  };

  return (
    <div className="space-y-6">
      <Panel className="p-5">
        <div className="flex items-center gap-4">
          <motion.div
            className="relative grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-[22px] border border-white/15"
            style={{ backgroundImage: `linear-gradient(135deg, ${accent.from} 0%, ${accent.to} 100%)` }}
            initial={false}
            animate={{ opacity: playing ? 1 : 0.55 }}
            transition={{ duration: 0.3 }}
          >
            <div className="absolute -right-4 -bottom-5 h-20 w-20 rounded-full border border-white/25" />
            <div className="absolute -right-1 -bottom-2 h-12 w-12 rounded-full bg-[var(--ink)]/25" />
            <Music2 size={30} strokeWidth={1.9} className="relative text-[var(--ink)]" />
          </motion.div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium tracking-[0.16em] text-slate-500 uppercase">
              {playing ? 'Now Playing' : '已暂停'}
            </p>
            <p
              className="mt-1.5 truncate text-[17px] leading-snug font-semibold text-white"
              data-now-playing
            >
              {device.track}
            </p>
            <p className="mt-1 text-xs text-slate-500">{device.name} · 本地模拟播放</p>
          </div>
        </div>

        <div className="mt-5">
          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundImage: `linear-gradient(90deg, ${accent.from}, ${accent.to})` }}
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 3, ease: 'linear' }}
            />
          </div>
          <div className="tnum mt-2 flex items-center justify-between font-mono text-[11px] text-slate-500">
            <span data-track-progress>{formatDuration(progress)}</span>
            <span>{formatDuration(duration)}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-7">
          <button
            type="button"
            aria-label="上一首"
            onClick={() => switchTrack(-1)}
            className="grid h-10 w-10 place-items-center rounded-full text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <SkipBack size={19} />
          </button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            aria-label={playing ? '暂停播放' : '播放'}
            data-play-toggle
            onClick={() => toggleDevice(device.id)}
            className="grid h-14 w-14 place-items-center rounded-full text-[var(--ink)] shadow-[0_14px_32px_-12px_rgba(var(--rgb-accent-clay),0.95)]"
            style={{ backgroundImage: `linear-gradient(135deg, ${accent.from}, ${accent.to})` }}
          >
            {playing ? (
              <Pause size={22} fill="currentColor" />
            ) : (
              <Play size={22} fill="currentColor" className="translate-x-[1px]" />
            )}
          </motion.button>
          <button
            type="button"
            aria-label="下一首"
            onClick={() => switchTrack(1)}
            className="grid h-10 w-10 place-items-center rounded-full text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <SkipForward size={19} />
          </button>
        </div>
      </Panel>

      <Section
        title="音量"
        right={
          <span
            className="tnum font-mono text-[13px] font-medium"
            style={{ color: playing ? accent.from : 'var(--warm-muted)' }}
          >
            {volume}%
          </span>
        }
      >
        <div className="flex items-center gap-3">
          <Volume2 size={16} className="shrink-0 text-slate-500" />
          <AuraSlider
            value={volume}
            min={0}
            max={100}
            disabled={!playing}
            onChange={(value) => patchDevice(device.id, { volume: value })}
            accent={accent.from}
            accentTo={accent.to}
            rgb={accent.rgb}
            label="音响音量"
            valueText={`${volume}%`}
          />
        </div>
      </Section>

      <Section
        title="播放列表"
        right={<span className="text-[11px] text-slate-500">{tracks.length} 首 · 点击切换</span>}
      >
        <div className="space-y-1.5">
          {tracks.map((track, index) => {
            const isCurrent = index === currentIndex;
            return (
              <button
                key={track.title}
                type="button"
                data-track={track.title}
                aria-pressed={isCurrent}
                onClick={() =>
                  patchDevice(device.id, {
                    track: track.title,
                    trackDuration: track.duration,
                    trackProgress: 0,
                    isOn: true,
                  })
                }
                className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors duration-200 ${
                  isCurrent
                    ? 'border-white/[0.12] bg-white/[0.06]'
                    : 'border-white/[0.05] bg-white/[0.02] hover:border-white/[0.1] hover:bg-white/[0.04]'
                }`}
              >
                <span
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
                  style={{
                    backgroundColor: isCurrent ? `rgba(${accent.rgb},0.18)` : 'rgba(255,255,255,0.04)',
                    color: isCurrent ? accent.from : 'var(--warm-muted)',
                  }}
                >
                  {isCurrent && playing ? (
                    <AudioLines size={14} />
                  ) : (
                    <span className="tnum font-mono text-[10px]">{index + 1}</span>
                  )}
                </span>
                <span
                  className={`min-w-0 flex-1 truncate text-[13px] ${
                    isCurrent ? 'font-medium text-white' : 'text-slate-300'
                  }`}
                >
                  {track.title}
                </span>
                <span className="tnum font-mono text-[11px] text-slate-500">
                  {formatDuration(track.duration)}
                </span>
              </button>
            );
          })}
        </div>
      </Section>
    </div>
  );
}

/* --------------------------------- 电视 --------------------------------- */

function TvDetail({ device, accent }: DetailControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const active = device.isOn;
  const volume = device.volume ?? 0;
  const source = device.source ?? 'hdmi';
  const sourceOption =
    TV_SOURCE_OPTIONS.find((option) => option.id === source) ?? TV_SOURCE_OPTIONS[0];

  return (
    <div className="space-y-6">
      <Panel className="p-3.5">
        <div
          className="relative flex h-44 items-center justify-center overflow-hidden rounded-[14px] border border-white/10"
          style={
            active
              ? { backgroundImage: 'linear-gradient(135deg, #3A1A10 0%, #5A2618 52%, #8C3A22 100%)' }
              : {
                  backgroundImage:
                    'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.015))',
                }
          }
        >
          {active ? (
            <>
              <div
                className="absolute inset-0 opacity-40"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 25% 20%, rgba(var(--rgb-accent-amber),0.5), transparent 45%), radial-gradient(circle at 80% 80%, rgba(var(--rgb-accent-clay),0.45), transparent 50%)',
                }}
              />
              <div className="absolute inset-x-6 top-1/2 h-px bg-white/10" />
              <div className="relative flex flex-col items-center gap-2 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/15 bg-white/10 text-sky-200 backdrop-blur">
                  <MonitorPlay size={22} />
                </span>
                <p className="text-[13px] font-medium text-white" data-tv-screen-source>
                  {TV_SOURCE_LABEL[source]}
                </p>
                <p className="flex items-center gap-1.5 text-[11px] text-slate-300">
                  <span className="live-dot scale-75 text-sky-300" />
                  正在播放
                </p>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 text-center text-slate-500">
              <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/[0.07] bg-white/[0.03]">
                <Power size={20} />
              </span>
              <p className="text-[13px]">屏幕已关闭</p>
              <p className="text-[11px] text-slate-600">打开电视后选择信号源</p>
            </div>
          )}
        </div>
        <div className="mt-3.5 flex items-center justify-between px-1.5 pb-1">
          <div>
            <p className="text-[11px] text-slate-500">当前信号源</p>
            <p className="mt-0.5 text-[13px] font-medium text-white/90">
              {active ? sourceOption.label : '待机'}
            </p>
          </div>
          <span className="tnum rounded-full border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-400">
            音量 {volume}%
          </span>
        </div>
      </Panel>

      <Section title="信号源">
        <div className="grid grid-cols-3 gap-2">
          {TV_SOURCE_OPTIONS.map((item) => {
            const SourceIcon = item.icon;
            const selected = source === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={!active}
                data-tv-source={item.id}
                aria-pressed={selected}
                onClick={() => patchDevice(device.id, { source: item.id })}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-3.5 text-center transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
                  selected
                    ? 'text-white'
                    : 'border-white/[0.07] bg-white/[0.025] text-slate-400 hover:border-white/[0.14] hover:bg-white/[0.05]'
                }`}
                style={
                  selected
                    ? {
                        borderColor: `rgba(${accent.rgb},0.42)`,
                        backgroundColor: `rgba(${accent.rgb},0.14)`,
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 10px 24px -16px rgba(${accent.rgb},0.9)`,
                      }
                    : undefined
                }
              >
                <SourceIcon size={18} strokeWidth={2} className={selected ? 'text-sky-200' : ''} />
                <span className="text-[12.5px] font-medium">{item.label}</span>
                <span className="text-[10.5px] text-slate-500">{item.desc}</span>
              </button>
            );
          })}
        </div>
      </Section>

      <Section
        title="音量"
        right={
          <span
            className="tnum font-mono text-[13px] font-medium"
            style={{ color: active ? accent.from : 'var(--warm-muted)' }}
          >
            {volume}%
          </span>
        }
      >
        <div className="flex items-center gap-3">
          <Volume2 size={16} className="shrink-0 text-slate-500" />
          <AuraSlider
            value={volume}
            min={0}
            max={100}
            disabled={!active}
            onChange={(value) => patchDevice(device.id, { volume: value })}
            accent={accent.from}
            accentTo={accent.to}
            rgb={accent.rgb}
            label="电视音量"
            valueText={`${volume}%`}
          />
        </div>
      </Section>
    </div>
  );
}

/* ------------------------------- 空气净化器 ------------------------------ */

const PURIFIER_LEVELS: PurifierLevel[] = ['low', 'auto', 'high'];

function PurifierDetail({ device, accent }: DetailControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const aqi = useHomeStore((state) => state.metrics.aqi);
  const active = device.isOn;
  const level = device.purifierLevel ?? 'auto';
  const pm25 = derivePm25(aqi);
  const levelInfo = getAqiLevel(aqi);

  return (
    <div className="space-y-6">
      <Panel className="p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">实时 PM2.5</p>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <AnimatedNumber
                value={pm25}
                className="tnum font-mono text-[40px] leading-none font-semibold tracking-tight text-white"
              />
              <span className="text-xs font-medium text-slate-400">μg/m³</span>
            </div>
            <p className="mt-2.5 text-xs text-slate-500">
              空气质量 <span style={{ color: levelInfo.color }}>{levelInfo.label}</span> · AQI {aqi}
            </p>
          </div>
          <div
            className="relative grid h-20 w-20 shrink-0 place-items-center rounded-full border"
            style={{
              borderColor: `rgba(${accent.rgb},0.28)`,
              backgroundColor: `rgba(${accent.rgb},0.08)`,
              color: accent.from,
            }}
          >
            {active && (
              <span
                className="absolute inset-0 animate-ping rounded-full opacity-10"
                style={{ backgroundColor: accent.from }}
              />
            )}
            <Leaf size={28} strokeWidth={1.9} className="relative" />
          </div>
        </div>
      </Panel>

      <Section
        title="净化风量"
        right={
          <span className="text-[11px]" style={{ color: active ? accent.from : 'var(--warm-muted)' }}>
            {active ? `${PURIFIER_LEVEL_LABEL[level]}模式` : '已关闭'}
          </span>
        }
        hint="开启净化后，全屋 AQI 与 PM2.5 会随着模拟数据逐步下降。"
      >
        <div className="grid grid-cols-3 gap-2">
          {PURIFIER_LEVELS.map((item) => (
            <DetailChip
              key={item}
              active={level === item}
              disabled={!active}
              accent={accent}
              onClick={() => patchDevice(device.id, { purifierLevel: item })}
            >
              {PURIFIER_LEVEL_LABEL[item]}
            </DetailChip>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* --------------------------------- 门锁 --------------------------------- */

function LockDetail({ device, accent, onRequestUnlock }: DetailControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const locked = Boolean(device.locked);
  const battery = device.battery ?? 0;
  const StatusIcon = locked ? Lock : LockOpen;

  return (
    <div className="space-y-6">
      <Panel className="p-6 text-center">
        <div
          className="pointer-events-none absolute inset-0 opacity-80"
          style={{
            background: `radial-gradient(70% 60% at 50% 0%, rgba(${accent.rgb},0.18), transparent 70%)`,
          }}
        />
        <div className="relative">
          <motion.div
            key={locked ? 'locked' : 'unlocked'}
            initial={{ scale: 0.85, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="mx-auto grid h-24 w-24 place-items-center rounded-full border"
            style={{
              borderColor: `rgba(${accent.rgb},0.3)`,
              backgroundColor: `rgba(${accent.rgb},0.1)`,
              color: accent.from,
              boxShadow: `0 0 44px -12px rgba(${accent.rgb},0.7), inset 0 1px 0 rgba(255,255,255,0.1)`,
            }}
          >
            <StatusIcon size={38} strokeWidth={1.8} />
          </motion.div>
          <p className="mt-4 text-lg font-semibold text-white">
            {locked ? '门户已上锁' : '门锁已解锁'}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            {locked
              ? '玄关门已安全锁定，离家或入睡时保持上锁'
              : '门锁处于打开状态，请确认门外情况并尽快上锁'}
          </p>
        </div>
      </Panel>

      <Section title="门锁操作" hint="解锁需要二次确认，避免误触；上锁会立即生效。">
        <div className="grid grid-cols-2 gap-2.5">
          <motion.button
            type="button"
            whileTap={locked ? undefined : { scale: 0.97 }}
            disabled={locked}
            data-lock-action="lock"
            onClick={() => patchDevice(device.id, { locked: true })}
            className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-300/30 bg-emerald-400/10 px-4 py-3.5 text-sm font-semibold text-emerald-200 transition-all duration-200 hover:bg-emerald-400/15 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-emerald-400/10"
          >
            <Lock size={16} />
            {locked ? '已上锁' : '上锁'}
          </motion.button>
          <motion.button
            type="button"
            whileTap={!locked ? undefined : { scale: 0.97 }}
            disabled={!locked}
            data-lock-action="unlock"
            onClick={onRequestUnlock}
            className="flex items-center justify-center gap-2 rounded-2xl border border-amber-300/30 bg-amber-400/10 px-4 py-3.5 text-sm font-semibold text-amber-200 transition-all duration-200 hover:bg-amber-400/15 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-amber-400/10"
          >
            <LockOpen size={16} />
            {locked ? '解锁门锁' : '已解锁'}
          </motion.button>
        </div>
      </Section>

      <Section
        title="电池电量"
        right={<span className="tnum font-mono text-[13px] font-medium text-slate-200">{battery}%</span>}
      >
        <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundImage: `linear-gradient(90deg, ${accent.from}, ${accent.to})` }}
            initial={false}
            animate={{ width: `${battery}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-500">
          <BatteryMedium size={13} />
          {battery >= 50 ? '电量充足' : battery >= 20 ? '电量偏低，请及时更换电池' : '电量不足，请立即更换电池'}
        </p>
      </Section>
    </div>
  );
}

/* ------------------------------- 扫地机器人 ------------------------------ */

const ROBOT_MODES: RobotMode[] = ['quiet', 'standard', 'strong'];

function RobotActionButton({
  primary,
  disabled,
  onClick,
  icon,
  label,
  accent,
  action,
}: {
  primary?: boolean;
  disabled?: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
  accent: Accent;
  action: string;
}) {
  return (
    <motion.button
      type="button"
      whileTap={disabled ? undefined : { scale: 0.96 }}
      disabled={disabled}
      data-robot-action={action}
      onClick={onClick}
      className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-[13px] font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
        primary
          ? 'border-transparent text-[var(--ink)]'
          : 'border-white/[0.08] bg-white/[0.04] text-slate-200 hover:border-white/[0.16] hover:bg-white/[0.08] disabled:hover:border-white/[0.08] disabled:hover:bg-white/[0.04]'
      }`}
      style={
        primary
          ? {
              backgroundImage: `linear-gradient(135deg, ${accent.from}, ${accent.to})`,
              boxShadow: disabled ? 'none' : `0 12px 28px -14px rgba(${accent.rgb},0.9)`,
            }
          : undefined
      }
    >
      {icon}
      {label}
    </motion.button>
  );
}

function RobotDetail({ device, accent }: DetailControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const state = getRobotState(device);
  const battery = device.battery ?? 0;
  const remaining = device.remainingMin ?? 28;
  const mode = device.robotMode ?? 'standard';
  const cleaning = state === 'cleaning';
  const docked = state === 'docked';
  const returning = state === 'returning';

  return (
    <div className="space-y-6">
      <Panel className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">当前状态</p>
            <p
              className="mt-1.5 text-[20px] font-semibold tracking-tight text-white"
              data-robot-state={state}
            >
              {ROBOT_STATE_LABEL[state]}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              {getRobotStateDescription(device)}
            </p>
          </div>
          <span
            className="relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl border"
            style={{
              borderColor: `rgba(${accent.rgb},0.3)`,
              backgroundColor: `rgba(${accent.rgb},0.1)`,
              color: accent.from,
              boxShadow: `0 0 30px -10px rgba(${accent.rgb},0.65)`,
            }}
          >
            {cleaning && (
              <span
                className="absolute inset-0 animate-ping rounded-2xl opacity-15"
                style={{ backgroundColor: accent.from }}
              />
            )}
            <Bot size={28} strokeWidth={1.9} className="relative" />
          </span>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-500">
              <BatteryMedium size={14} />
              电池电量
            </span>
            <span className="tnum font-mono text-[13px] font-medium text-slate-200" data-robot-battery>
              {battery}%
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.07]">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundImage: `linear-gradient(90deg, ${accent.from}, ${accent.to})` }}
              initial={false}
              animate={{ width: `${battery}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </Panel>

      <Section
        title="清扫控制"
        hint="清扫过程中会模拟消耗电量与剩余时间；点击回充后机器人将返回充电座。"
      >
        <div className="grid grid-cols-3 gap-2">
          <RobotActionButton
            primary
            disabled={cleaning}
            accent={accent}
            action="start"
            icon={<Play size={15} fill="currentColor" />}
            label={state === 'paused' ? '继续清扫' : '开始清扫'}
            onClick={() =>
              patchDevice(device.id, {
                robotState: 'cleaning',
                remainingMin: remaining > 0 ? remaining : 28,
              })
            }
          />
          <RobotActionButton
            disabled={!cleaning}
            accent={accent}
            action="pause"
            icon={<Pause size={15} fill="currentColor" />}
            label="暂停"
            onClick={() => patchDevice(device.id, { robotState: 'paused' })}
          />
          <RobotActionButton
            disabled={docked || returning}
            accent={accent}
            action="dock"
            icon={<BatteryCharging size={16} />}
            label={returning ? '回充中' : '回充'}
            onClick={() => patchDevice(device.id, { robotState: 'returning' })}
          />
        </div>
      </Section>

      <Section
        title="清扫模式"
        right={<span className="text-[11px] text-slate-500">{ROBOT_MODE_LABEL[mode]}</span>}
      >
        <div className="grid grid-cols-3 gap-2">
          {ROBOT_MODES.map((item) => (
            <DetailChip
              key={item}
              active={mode === item}
              disabled={!cleaning}
              accent={accent}
              onClick={() => patchDevice(device.id, { robotMode: item })}
            >
              {ROBOT_MODE_LABEL[item]}
            </DetailChip>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* --------------------------------- 冰箱 --------------------------------- */

const FRIDGE_MODES: { id: FridgeMode; label: string }[] = [
  { id: 'smart', label: '智能' },
  { id: 'quick', label: '速冷' },
  { id: 'eco', label: '节能' },
];

function FridgeDetail({ device, accent }: DetailControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const active = device.isOn;
  const fridgeTemp = device.fridgeTemp ?? 4;
  const freezerTemp = device.freezerTemp ?? -18;
  const mode = device.fridgeMode ?? 'smart';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3">
        <Panel className="p-4">
          <p className="text-[11px] text-slate-500">冷藏室</p>
          <div className="mt-2 flex items-baseline gap-1">
            <AnimatedNumber
              value={active ? fridgeTemp : 0}
              className="tnum font-mono text-[34px] leading-none font-semibold tracking-tight text-white"
            />
            <span className="text-sm font-medium text-slate-400">°C</span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundImage: `linear-gradient(90deg, ${accent.from}, ${accent.to})` }}
              initial={false}
              animate={{ width: `${((fridgeTemp - 2) / 6) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
          <p className="mt-2 text-[10.5px] text-slate-500">建议 2–8°C · 最佳 4°C</p>
        </Panel>
        <Panel className="p-4">
          <p className="text-[11px] text-slate-500">冷冻室</p>
          <div className="mt-2 flex items-baseline gap-1">
            <AnimatedNumber
              value={freezerTemp}
              className="tnum font-mono text-[34px] leading-none font-semibold tracking-tight text-white"
            />
            <span className="text-sm font-medium text-slate-400">°C</span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundImage: `linear-gradient(90deg, ${accent.from}, ${accent.to})` }}
              initial={false}
              animate={{ width: `${((freezerTemp + 24) / 8) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
          <p className="mt-2 text-[10.5px] text-slate-500">建议 -24–-16°C · 最佳 -18°C</p>
        </Panel>
      </div>

      <Section
        title="冷藏室温度"
        right={
          <span
            className="tnum font-mono text-[13px] font-medium"
            style={{ color: active ? accent.from : 'var(--warm-muted)' }}
          >
            {fridgeTemp}°C
          </span>
        }
      >
        <AuraSlider
          value={fridgeTemp}
          min={2}
          max={8}
          disabled={!active}
          onChange={(value) => patchDevice(device.id, { fridgeTemp: value })}
          accent={accent.from}
          accentTo={accent.to}
          rgb={accent.rgb}
          label="冷藏室温度"
          valueText={`${fridgeTemp}°C`}
        />
        <div className="mt-1 flex justify-between text-[10px] text-slate-600">
          <span>2°C</span>
          <span>5°C</span>
          <span>8°C</span>
        </div>
      </Section>

      <Section
        title="冷冻室温度"
        right={
          <span
            className="tnum font-mono text-[13px] font-medium"
            style={{ color: active ? accent.from : 'var(--warm-muted)' }}
          >
            {freezerTemp}°C
          </span>
        }
      >
        <AuraSlider
          value={freezerTemp}
          min={-24}
          max={-16}
          disabled={!active}
          onChange={(value) => patchDevice(device.id, { freezerTemp: value })}
          accent={accent.from}
          accentTo={accent.to}
          rgb={accent.rgb}
          label="冷冻室温度"
          valueText={`${freezerTemp}°C`}
        />
        <div className="mt-1 flex justify-between text-[10px] text-slate-600">
          <span>-24°C</span>
          <span>-20°C</span>
          <span>-16°C</span>
        </div>
      </Section>

      <Section title="运行模式">
        <div className="grid grid-cols-3 gap-2">
          {FRIDGE_MODES.map((item) => (
            <DetailChip
              key={item.id}
              active={mode === item.id}
              disabled={!active}
              accent={accent}
              onClick={() => patchDevice(device.id, { fridgeMode: item.id })}
            >
              {item.label}
            </DetailChip>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* -------------------------------- 油烟机 -------------------------------- */

const GEAR_LEVELS: GearLevel[] = ['low', 'medium', 'high'];

function HoodDetail({ device, accent }: DetailControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const active = device.isOn;
  const level = device.hoodLevel ?? 'medium';
  const activeIndex = GEAR_LEVELS.indexOf(level) + 1;

  return (
    <div className="space-y-6">
      <Panel className="p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-end justify-center gap-1.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3 pb-4">
            {GEAR_LEVELS.map((item, index) => (
              <motion.span
                key={item}
                className="w-2 rounded-full"
                style={{
                  backgroundColor:
                    active && index < activeIndex ? accent.from : 'rgba(255,255,255,0.1)',
                }}
                initial={false}
                animate={{
                  height: active && index < activeIndex ? (index + 1) * 7 + 4 : 5,
                  opacity: active && index < activeIndex ? 1 : 0.5,
                }}
                transition={{ duration: 0.3 }}
              />
            ))}
          </div>
          <div>
            <p className="text-xs text-slate-500">当前风量</p>
            <p className="mt-1 text-[24px] font-semibold tracking-tight text-white">
              {active ? GEAR_LEVEL_LABEL[level] : '已关闭'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {active ? '正在排风 · 厨房油烟实时排出' : '打开油烟机后可切换风量档位'}
            </p>
          </div>
        </div>
      </Panel>

      <Section
        title="风量档位"
        right={
          <span className="text-[11px]" style={{ color: active ? accent.from : 'var(--warm-muted)' }}>
            {active ? GEAR_LEVEL_LABEL[level] : '待机'}
          </span>
        }
        hint="高档适合爆炒，中档适合日常烹饪，低档适合炖煮或煲汤。"
      >
        <div className="grid grid-cols-3 gap-2">
          {GEAR_LEVELS.map((item) => (
            <DetailChip
              key={item}
              active={level === item}
              disabled={!active}
              accent={accent}
              onClick={() => patchDevice(device.id, { hoodLevel: item })}
            >
              {GEAR_LEVEL_LABEL[item]}
            </DetailChip>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* --------------------------------- 浴霸 --------------------------------- */

function HeaterDetail({ device, accent }: DetailControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const bath = useHomeStore((state) => state.roomMetrics.bathroom);
  const active = device.isOn;
  const level = device.heaterLevel ?? 'medium';

  return (
    <div className="space-y-6">
      <Panel className="p-5">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(70% 80% at 80% 0%, rgba(${accent.rgb},${active ? 0.22 : 0.05}), transparent 70%)`,
          }}
        />
        <div className="relative flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">卫生间实时温度</p>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <AnimatedNumber
                value={bath.temperature}
                decimals={1}
                className="tnum font-mono text-[40px] leading-none font-semibold tracking-tight text-white"
              />
              <span className="text-sm font-medium text-slate-400">°C</span>
            </div>
            <p className="mt-2.5 text-xs text-slate-500">
              取暖强度{' '}
              <span style={{ color: active ? accent.from : 'var(--warm-muted)' }}>
                {active ? HEATER_LEVEL_LABEL[level] : '未开启'}
              </span>{' '}
              · 湿度 {bath.humidity}%
            </p>
          </div>
          <span
            className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border"
            style={{
              borderColor: `rgba(${accent.rgb},0.3)`,
              backgroundColor: `rgba(${accent.rgb},${active ? 0.16 : 0.05})`,
              color: active ? accent.from : 'var(--warm-muted)',
              boxShadow: active ? `0 0 34px -10px rgba(${accent.rgb},0.75)` : 'none',
            }}
          >
            <Heater size={28} strokeWidth={1.9} />
          </span>
        </div>
      </Panel>

      <Section title="取暖档位" hint="开启浴霸后，卫生间温度会逐步上升，可在上方实时看到变化。">
        <div className="grid grid-cols-3 gap-2">
          {GEAR_LEVELS.map((item) => (
            <DetailChip
              key={item}
              active={level === item}
              disabled={!active}
              accent={accent}
              onClick={() => patchDevice(device.id, { heaterLevel: item })}
            >
              <Flame size={13} strokeWidth={2.2} />
              {HEATER_LEVEL_LABEL[item]}
            </DetailChip>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* -------------------------------- 热水器 -------------------------------- */

function WaterHeaterDetail({ device, accent }: DetailControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const active = device.isOn;
  const temp = device.waterTemp ?? 48;
  const mode = device.waterMode ?? 'eco';

  return (
    <div className="space-y-6">
      <Panel className="p-5">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(80% 90% at 15% 0%, rgba(${accent.rgb},${active ? 0.18 : 0.04}), transparent 65%)`,
          }}
        />
        <div className="relative">
          <p className="text-xs text-slate-500">目标水温</p>
          <div className="mt-2.5 flex items-center gap-4">
            <StepperButton
              icon={<Minus size={17} strokeWidth={2.4} />}
              label="降低水温"
              disabled={!active || temp <= 35}
              onClick={() => patchDevice(device.id, { waterTemp: clamp(temp - 1, 35, 60) })}
            />
            <div className="flex min-w-[112px] items-baseline justify-center gap-1.5">
              <AnimatedNumber
                value={temp}
                className="tnum font-mono text-[46px] leading-none font-semibold tracking-tight text-white"
              />
              <span className="text-base font-medium text-slate-400">°C</span>
            </div>
            <StepperButton
              icon={<Plus size={17} strokeWidth={2.4} />}
              label="升高水温"
              disabled={!active || temp >= 60}
              onClick={() => patchDevice(device.id, { waterTemp: clamp(temp + 1, 35, 60) })}
            />
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {active ? `${WATER_MODE_LABEL[mode]}模式 · 35–60°C 可调` : '热水器已关闭'}
          </p>
        </div>
      </Panel>

      <Section
        title="水温"
        right={
          <span
            className="tnum font-mono text-[13px] font-medium"
            style={{ color: active ? accent.from : 'var(--warm-muted)' }}
          >
            {temp}°C
          </span>
        }
      >
        <AuraSlider
          value={temp}
          min={35}
          max={60}
          disabled={!active}
          onChange={(value) => patchDevice(device.id, { waterTemp: value })}
          accent={accent.from}
          accentTo={accent.to}
          rgb={accent.rgb}
          label="热水器目标水温"
          valueText={`${temp}°C`}
        />
        <div className="mt-1 flex justify-between text-[10px] text-slate-600">
          <span>35°C</span>
          <span>48°C 舒适</span>
          <span>60°C</span>
        </div>
      </Section>

      <Section title="加热模式" hint="即热模式加热更快、功率更高；节能模式适合日常保温。">
        <div className="grid grid-cols-2 gap-2">
          {(['instant', 'eco'] as WaterHeaterMode[]).map((item) => (
            <DetailChip
              key={item}
              active={mode === item}
              disabled={!active}
              accent={accent}
              onClick={() => patchDevice(device.id, { waterMode: item })}
            >
              {WATER_MODE_LABEL[item]}
            </DetailChip>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* --------------------------------- 分发 --------------------------------- */

/** 设备详情抽屉内按设备类型渲染的专属控制区 */
export function DeviceDetailControls(props: DetailControlProps) {
  const { device } = props;

  switch (device.type) {
    case 'light':
      return <LightDetail {...props} />;
    case 'ac':
      return <AcDetail {...props} />;
    case 'curtain':
      return <CurtainDetail {...props} />;
    case 'speaker':
      return <SpeakerDetail {...props} />;
    case 'tv':
      return <TvDetail {...props} />;
    case 'purifier':
      return <PurifierDetail {...props} />;
    case 'lock':
      return <LockDetail {...props} />;
    case 'robot':
      return <RobotDetail {...props} />;
    case 'fridge':
      return <FridgeDetail {...props} />;
    case 'hood':
      return <HoodDetail {...props} />;
    case 'heater':
      return <HeaterDetail {...props} />;
    case 'waterheater':
      return <WaterHeaterDetail {...props} />;
  }
}
