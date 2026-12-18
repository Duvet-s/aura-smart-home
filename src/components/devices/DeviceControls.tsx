import { motion } from 'framer-motion';
import {
  BatteryMedium,
  Blinds,
  Flame,
  Minus,
  MonitorPlay,
  Plus,
  ShieldCheck,
  Sun,
  Volume2,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { AC_MODE_OPTIONS } from '../../data/devices';
import {
  GEAR_LEVEL_LABEL,
  HEATER_LEVEL_LABEL,
  PURIFIER_LEVEL_LABEL,
  TV_SOURCE_LABEL,
  WATER_MODE_LABEL,
  clamp,
  derivePm25,
  getRobotState,
} from '../../lib/home';
import { useHomeStore } from '../../store/useHomeStore';
import type {
  Accent,
  Device,
  FridgeMode,
  GearLevel,
  PurifierLevel,
  RobotMode,
  TvSource,
  WaterHeaterMode,
} from '../../types/home';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { AuraSlider } from '../ui/AuraSlider';

interface ControlProps {
  device: Device;
  accent: Accent;
}

/* ------------------------------- 共用小组件 ------------------------------- */

interface OptionChipProps {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  accent: Accent;
  children: ReactNode;
  ariaLabel?: string;
}

function OptionChip({ active, disabled, onClick, accent, children, ariaLabel }: OptionChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      aria-label={ariaLabel}
      className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-[11px] font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? 'text-white'
          : 'border-white/[0.07] bg-white/[0.025] text-slate-400 hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-slate-200'
      }`}
      style={
        active
          ? {
              borderColor: `rgba(${accent.rgb},0.4)`,
              backgroundColor: `rgba(${accent.rgb},0.14)`,
              boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 20px -14px rgba(${accent.rgb},0.85)`,
            }
          : undefined
      }
    >
      {children}
    </button>
  );
}

interface StepButtonProps {
  icon: ReactNode;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}

function StepButton({ icon, label, disabled, onClick }: StepButtonProps) {
  return (
    <motion.button
      type="button"
      whileTap={disabled ? undefined : { scale: 0.88 }}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-8 w-8 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-200 transition-colors duration-200 hover:border-white/[0.16] hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/[0.08] disabled:hover:bg-white/[0.04]"
    >
      {icon}
    </motion.button>
  );
}

/* --------------------------------- 灯光 --------------------------------- */

function LightControls({ device, accent }: ControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const brightness = device.brightness ?? 0;
  const active = device.isOn;

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs text-slate-400">
          <Sun size={13} className="text-slate-500" />
          亮度
        </span>
        <span
          className="tnum font-mono text-[13px] font-medium"
          style={{ color: active ? accent.from : 'var(--warm-muted)' }}
        >
          {brightness}%
        </span>
      </div>
      <AuraSlider
        value={brightness}
        min={1}
        max={100}
        disabled={!active}
        onChange={(value) => patchDevice(device.id, { brightness: value })}
        accent={accent.from}
        accentTo={accent.to}
        rgb={accent.rgb}
        label={`${device.name}亮度`}
        valueText={`${brightness}%`}
      />
      <div className="mt-0.5 flex items-center justify-between text-[10px] tracking-wide text-slate-600">
        <span>微光</span>
        <span>温馨</span>
        <span>明亮</span>
      </div>
    </div>
  );
}

/* --------------------------------- 空调 --------------------------------- */

function AcControls({ device, accent }: ControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const active = device.isOn;
  const temp = device.targetTemp ?? 24;
  const mode = device.acMode ?? 'cool';

  const stepTemp = (delta: number) =>
    patchDevice(device.id, { targetTemp: clamp(temp + delta, 16, 30) });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <StepButton
            icon={<Minus size={14} strokeWidth={2.4} />}
            label="降低目标温度"
            disabled={!active || temp <= 16}
            onClick={() => stepTemp(-1)}
          />
          <div className="flex min-w-[82px] items-baseline justify-center gap-1">
            <AnimatedNumber
              value={temp}
              className="tnum font-mono text-[28px] leading-none font-semibold tracking-tight text-white"
            />
            <span className="text-[13px] font-medium text-slate-400">°C</span>
          </div>
          <StepButton
            icon={<Plus size={14} strokeWidth={2.4} />}
            label="升高目标温度"
            disabled={!active || temp >= 30}
            onClick={() => stepTemp(1)}
          />
        </div>
        <span className="rounded-full border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-[11px] whitespace-nowrap text-slate-400">
          目标温度
        </span>
      </div>

      <AuraSlider
        value={temp}
        min={16}
        max={30}
        disabled={!active}
        onChange={(value) => patchDevice(device.id, { targetTemp: value })}
        accent={accent.from}
        accentTo={accent.to}
        rgb={accent.rgb}
        label={`${device.name}目标温度`}
        valueText={`${temp}°C`}
      />

      <div className="grid grid-cols-3 gap-1.5">
        {AC_MODE_OPTIONS.map((item) => {
          const ModeIcon = item.icon;
          return (
            <OptionChip
              key={item.id}
              active={mode === item.id}
              disabled={!active}
              accent={accent}
              onClick={() => patchDevice(device.id, { acMode: item.id })}
              ariaLabel={`${device.name}切换为${item.label}模式`}
            >
              <ModeIcon size={12} strokeWidth={2.2} />
              {item.label}
            </OptionChip>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------------- 窗帘 --------------------------------- */

function CurtainControls({ device, accent }: ControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const position = device.position ?? 0;

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs text-slate-400">
          <Blinds size={13} className="text-slate-500" />
          开合度
        </span>
        <span
          className="tnum font-mono text-[13px] font-medium"
          style={{ color: position > 0 ? accent.from : 'var(--warm-muted)' }}
        >
          {position}%
        </span>
      </div>
      <AuraSlider
        value={position}
        min={0}
        max={100}
        onChange={(value) => patchDevice(device.id, { position: value })}
        accent={accent.from}
        accentTo={accent.to}
        rgb={accent.rgb}
        label={`${device.name}开合度`}
        valueText={`${position}%`}
      />
      <div className="mt-0.5 flex items-center justify-between text-[10px] tracking-wide text-slate-600">
        <span>闭合</span>
        <span>半开</span>
        <span>全开</span>
      </div>
    </div>
  );
}

/* --------------------------------- 音响 --------------------------------- */

const EQ_BARS = [0, 1, 2, 3, 4];

function SpeakerControls({ device, accent }: ControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const active = device.isOn;
  const volume = device.volume ?? 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-3">
        <div className="flex h-6 w-8 shrink-0 items-end justify-center gap-[3px]" aria-hidden="true">
          {EQ_BARS.map((bar) => (
            <motion.span
              key={bar}
              className="w-[3px] rounded-full"
              style={{ backgroundColor: active ? accent.from : 'var(--warm-faint)' }}
              initial={false}
              animate={active ? { height: [6, 22, 10, 18, 7] } : { height: 4 }}
              transition={
                active
                  ? {
                      duration: 1.05 + bar * 0.16,
                      repeat: Infinity,
                      repeatType: 'mirror',
                      ease: 'easeInOut',
                      delay: bar * 0.08,
                    }
                  : { duration: 0.25 }
              }
            />
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-white/90">
            {active ? '正在播放' : '已暂停'}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-slate-500">{device.track}</p>
        </div>
        <Volume2 size={15} className={active ? 'text-slate-300' : 'text-slate-600'} />
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="text-slate-400">音量</span>
          <span
            className="tnum font-mono text-[13px] font-medium"
            style={{ color: active ? accent.from : 'var(--warm-muted)' }}
          >
            {volume}%
          </span>
        </div>
        <AuraSlider
          value={volume}
          min={0}
          max={100}
          disabled={!active}
          onChange={(value) => patchDevice(device.id, { volume: value })}
          accent={accent.from}
          accentTo={accent.to}
          rgb={accent.rgb}
          label={`${device.name}音量`}
          valueText={`${volume}%`}
        />
      </div>
    </div>
  );
}

/* --------------------------------- 电视 --------------------------------- */

const TV_SOURCES: { id: TvSource; label: string }[] = [
  { id: 'hdmi', label: 'HDMI 1' },
  { id: 'cast', label: '无线投屏' },
  { id: 'live', label: '电视直播' },
];

function TvControls({ device, accent }: ControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const active = device.isOn;
  const source = device.source ?? 'hdmi';

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-3">
        <span
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border transition-colors duration-300"
          style={
            active
              ? {
                  borderColor: `rgba(${accent.rgb},0.3)`,
                  backgroundColor: `rgba(${accent.rgb},0.14)`,
                  color: accent.from,
                }
              : {
                  borderColor: 'rgba(255,255,255,0.07)',
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  color: 'var(--warm-muted)',
                }
          }
        >
          <MonitorPlay size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-white/90">
            {active ? '正在播放' : '待机中'}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-slate-500">
            {active ? TV_SOURCE_LABEL[source] : '打开电视继续观看'}
          </p>
        </div>
        {active && <span className="live-dot text-sky-300" />}
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {TV_SOURCES.map((item) => (
          <OptionChip
            key={item.id}
            active={source === item.id}
            disabled={!active}
            accent={accent}
            onClick={() => patchDevice(device.id, { source: item.id })}
          >
            {item.label}
          </OptionChip>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------- 净化器 -------------------------------- */

const PURIFIER_LEVELS: { id: PurifierLevel; label: string }[] = [
  { id: 'low', label: '静音' },
  { id: 'auto', label: '自动' },
  { id: 'high', label: '强劲' },
];

function PurifierControls({ device, accent }: ControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const aqi = useHomeStore((state) => state.metrics.aqi);
  const active = device.isOn;
  const level = device.purifierLevel ?? 'auto';
  const pm25 = derivePm25(aqi);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-3">
        <div>
          <p className="text-[11px] text-slate-500">实时 PM2.5</p>
          <p className="mt-1 flex items-baseline gap-1">
            <AnimatedNumber
              value={pm25}
              className="tnum font-mono text-[20px] leading-none font-semibold text-white"
            />
            <span className="text-[11px] text-slate-500">μg/m³</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-slate-500">运行风量</p>
          <p
            className="mt-1 text-[13px] font-medium"
            style={{ color: active ? accent.from : 'var(--warm-muted)' }}
          >
            {active ? `${PURIFIER_LEVEL_LABEL[level]}模式` : '已关闭'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {PURIFIER_LEVELS.map((item) => (
          <OptionChip
            key={item.id}
            active={level === item.id}
            disabled={!active}
            accent={accent}
            onClick={() => patchDevice(device.id, { purifierLevel: item.id })}
          >
            {item.label}
          </OptionChip>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------- 门锁 --------------------------------- */

function LockControls({ device, accent }: ControlProps) {
  const locked = Boolean(device.locked);
  const battery = device.battery ?? 0;

  return (
    <div className="space-y-3">
      <div
        className="rounded-2xl border px-3.5 py-3 transition-colors duration-300"
        style={{
          borderColor: `rgba(${accent.rgb},0.2)`,
          backgroundColor: `rgba(${accent.rgb},0.06)`,
        }}
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-slate-500">安防状态</span>
          <span
            className="flex items-center gap-1.5 text-[11px] font-medium"
            style={{ color: accent.from }}
          >
            <ShieldCheck size={12} />
            {locked ? '已布防' : '未布防'}
          </span>
        </div>
        <p className="mt-2 text-[13px] font-medium text-white/90">
          {locked ? '门已上锁，安心无忧' : '门锁已打开，请留意门户'}
        </p>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="flex items-center gap-1.5 text-slate-500">
            <BatteryMedium size={13} />
            电池电量
          </span>
          <span className="tnum font-mono text-slate-300">{battery}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundImage: `linear-gradient(90deg, ${accent.from}, ${accent.to})` }}
            initial={false}
            animate={{ width: `${battery}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- 扫地机器人 ------------------------------ */

const ROBOT_MODES: { id: RobotMode; label: string }[] = [
  { id: 'quiet', label: '安静' },
  { id: 'standard', label: '标准' },
  { id: 'strong', label: '强力' },
];

function RobotControls({ device, accent }: ControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const state = getRobotState(device);
  const mode = device.robotMode ?? 'standard';
  const battery = device.battery ?? 0;
  const remaining = device.remainingMin ?? 28;

  const summary =
    state === 'cleaning'
      ? `客厅区域清扫中 · 约剩 ${remaining} 分钟`
      : state === 'paused'
        ? '清扫已暂停 · 可在详情中继续或回充'
        : state === 'returning'
          ? '正在返回充电座…'
          : '已回充待命 · 随时可出发';

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-3">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-500">电池电量</span>
          <span className="tnum font-mono text-slate-300">{battery}%</span>
        </div>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundImage: `linear-gradient(90deg, ${accent.from}, ${accent.to})` }}
            initial={false}
            animate={{ width: `${battery}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
        <p className="mt-2 text-[11px] text-slate-500">{summary}</p>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {ROBOT_MODES.map((item) => (
          <OptionChip
            key={item.id}
            active={mode === item.id}
            disabled={state !== 'cleaning'}
            accent={accent}
            onClick={() => patchDevice(device.id, { robotMode: item.id })}
          >
            {item.label}
          </OptionChip>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------- 冰箱 --------------------------------- */

const FRIDGE_MODES: { id: FridgeMode; label: string }[] = [
  { id: 'smart', label: '智能' },
  { id: 'quick', label: '速冷' },
  { id: 'eco', label: '节能' },
];

function FridgeControls({ device, accent }: ControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const active = device.isOn;
  const fridgeTemp = device.fridgeTemp ?? 4;
  const freezerTemp = device.freezerTemp ?? -18;
  const mode = device.fridgeMode ?? 'smart';

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] px-3 py-2.5">
          <p className="text-[10px] text-slate-500">冷藏室</p>
          <p className="mt-1 flex items-baseline gap-1">
            <span className="tnum font-mono text-[20px] leading-none font-semibold text-white">
              {fridgeTemp}
            </span>
            <span className="text-[11px] text-slate-400">°C</span>
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] px-3 py-2.5">
          <p className="text-[10px] text-slate-500">冷冻室</p>
          <p className="mt-1 flex items-baseline gap-1">
            <span className="tnum font-mono text-[20px] leading-none font-semibold text-white">
              {freezerTemp}
            </span>
            <span className="text-[11px] text-slate-400">°C</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {FRIDGE_MODES.map((item) => (
          <OptionChip
            key={item.id}
            active={mode === item.id}
            disabled={!active}
            accent={accent}
            onClick={() => patchDevice(device.id, { fridgeMode: item.id })}
          >
            {item.label}
          </OptionChip>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------- 油烟机 -------------------------------- */

const GEAR_LEVELS: GearLevel[] = ['low', 'medium', 'high'];

function HoodControls({ device, accent }: ControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const active = device.isOn;
  const level = device.hoodLevel ?? 'medium';
  const activeIndex = GEAR_LEVELS.indexOf(level) + 1;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-2.5">
        <div className="flex h-6 w-7 shrink-0 items-end justify-center gap-1" aria-hidden="true">
          {GEAR_LEVELS.map((item, index) => (
            <span
              key={item}
              className="w-1.5 rounded-full transition-all duration-300"
              style={{
                height: active && index < activeIndex ? (index + 1) * 5 + 7 : 4,
                backgroundColor:
                  active && index < activeIndex ? accent.from : 'rgba(255,255,255,0.12)',
              }}
            />
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] text-slate-500">当前风量</p>
          <p
            className="mt-0.5 text-[13px] font-medium"
            style={{ color: active ? accent.from : 'var(--warm-muted)' }}
          >
            {active ? GEAR_LEVEL_LABEL[level] : '已关闭'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {GEAR_LEVELS.map((item) => (
          <OptionChip
            key={item}
            active={level === item}
            disabled={!active}
            accent={accent}
            onClick={() => patchDevice(device.id, { hoodLevel: item })}
          >
            {GEAR_LEVEL_LABEL[item]}
          </OptionChip>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------- 浴霸 --------------------------------- */

function HeaterControls({ device, accent }: ControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const active = device.isOn;
  const level = device.heaterLevel ?? 'medium';
  const levelIndex = GEAR_LEVELS.indexOf(level);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-3">
        <div>
          <p className="text-[11px] text-slate-500">取暖强度</p>
          <p
            className="mt-0.5 text-[13px] font-medium"
            style={{ color: active ? accent.from : 'var(--warm-muted)' }}
          >
            {active ? HEATER_LEVEL_LABEL[level] : '已关闭'}
          </p>
        </div>
        <div className="flex items-center gap-1" aria-hidden="true">
          {GEAR_LEVELS.map((item, index) => {
            const lit = active && index <= levelIndex;
            return (
              <Flame
                key={item}
                size={15}
                className="transition-colors duration-300"
                style={{ color: lit ? accent.from : 'rgba(255,255,255,0.14)', fill: lit ? accent.from : 'transparent' }}
              />
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {GEAR_LEVELS.map((item) => (
          <OptionChip
            key={item}
            active={level === item}
            disabled={!active}
            accent={accent}
            onClick={() => patchDevice(device.id, { heaterLevel: item })}
          >
            {HEATER_LEVEL_LABEL[item]}
          </OptionChip>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------- 热水器 -------------------------------- */

function WaterHeaterControls({ device, accent }: ControlProps) {
  const patchDevice = useHomeStore((state) => state.patchDevice);
  const active = device.isOn;
  const temp = device.waterTemp ?? 48;
  const mode = device.waterMode ?? 'eco';

  return (
    <div className="space-y-3">
      <div>
        <div className="mb-1 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs text-slate-400">
            <Flame size={13} className="text-slate-500" />
            目标水温
          </span>
          <span
            className="tnum font-mono text-[13px] font-medium"
            style={{ color: active ? accent.from : 'var(--warm-muted)' }}
          >
            {temp}°C
          </span>
        </div>
        <AuraSlider
          value={temp}
          min={35}
          max={60}
          disabled={!active}
          onChange={(value) => patchDevice(device.id, { waterTemp: value })}
          accent={accent.from}
          accentTo={accent.to}
          rgb={accent.rgb}
          label={`${device.name}目标水温`}
          valueText={`${temp}°C`}
        />
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {(['instant', 'eco'] as WaterHeaterMode[]).map((item) => (
          <OptionChip
            key={item}
            active={mode === item}
            disabled={!active}
            accent={accent}
            onClick={() => patchDevice(device.id, { waterMode: item })}
          >
            {WATER_MODE_LABEL[item]}
          </OptionChip>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------- 分发 --------------------------------- */

/** 按设备类型渲染对应的卡片控制区 */
export function DeviceControls({ device, accent }: ControlProps) {
  switch (device.type) {
    case 'light':
      return <LightControls device={device} accent={accent} />;
    case 'ac':
      return <AcControls device={device} accent={accent} />;
    case 'curtain':
      return <CurtainControls device={device} accent={accent} />;
    case 'speaker':
      return <SpeakerControls device={device} accent={accent} />;
    case 'tv':
      return <TvControls device={device} accent={accent} />;
    case 'purifier':
      return <PurifierControls device={device} accent={accent} />;
    case 'lock':
      return <LockControls device={device} accent={accent} />;
    case 'robot':
      return <RobotControls device={device} accent={accent} />;
    case 'fridge':
      return <FridgeControls device={device} accent={accent} />;
    case 'hood':
      return <HoodControls device={device} accent={accent} />;
    case 'heater':
      return <HeaterControls device={device} accent={accent} />;
    case 'waterheater':
      return <WaterHeaterControls device={device} accent={accent} />;
  }
}
