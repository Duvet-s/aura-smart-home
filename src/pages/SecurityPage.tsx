import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BatteryMedium,
  Cctv,
  Clock,
  Lock,
  LockOpen,
  Maximize2,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  X,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import { useEffect, useState } from 'react';
import { CameraFeed } from '../components/security/CameraFeed';
import { EntryTimeline } from '../components/security/EntryTimeline';
import { CAMERAS } from '../data/security';
import { useClock } from '../hooks/useClock';
import { useHomeStore } from '../store/useHomeStore';

/**
 * 安防页：
 * 1. 摄像头墙（4 路本地模拟画面，点击放大查看）
 * 2. 门锁与出入记录时间线（与门锁设备状态联动，含异常红色记录）
 * 3. 布防 / 撤防切换（布防后摄像头墙与顶部状态栏同步呈现警戒状态）
 */
export function SecurityPage() {
  const securityArmed = useHomeStore((state) => state.securityArmed);
  const setSecurityArmed = useHomeStore((state) => state.setSecurityArmed);
  const entryLogs = useHomeStore((state) => state.entryLogs);
  const lock = useHomeStore(
    (state) => state.devices.find((device) => device.id === 'entry-lock') ?? null,
  );
  const openDeviceDetail = useHomeStore((state) => state.openDeviceDetail);
  const clock = useClock();

  const [zoomCamId, setZoomCamId] = useState<string | null>(null);
  const zoomCam = CAMERAS.find((camera) => camera.id === zoomCamId) ?? null;

  // 放大查看时锁定页面滚动，支持 Esc 关闭
  useEffect(() => {
    if (!zoomCamId) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setZoomCamId(null);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [zoomCamId]);

  const locked = lock?.locked ?? true;
  const battery = lock?.battery ?? 86;
  const abnormalCount = entryLogs.filter((log) => log.abnormal).length;
  const accentRgb = securityArmed ? 'var(--rgb-accent-amber)' : 'var(--rgb-success)';
  const accentColor = securityArmed ? 'var(--tag-amber)' : 'var(--tag-success)';

  return (
    <motion.div
      key="security"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6 lg:space-y-8"
    >
      {/* 页头 */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-medium tracking-[0.24em] text-emerald-200 uppercase">
            <span className="h-1 w-1 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(var(--rgb-success),0.9)]" />
            Security · 全屋安防
          </p>
          <h1 className="mt-2.5 text-[26px] leading-tight font-semibold tracking-tight text-white sm:text-[32px]">
            安防
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            4 路摄像头 · 门锁与出入记录 · 布防状态与顶部状态栏实时同步
          </p>
        </div>

        <span
          data-security-page-status={securityArmed ? 'armed' : 'disarmed'}
          className="glass-chip flex items-center gap-2 self-start rounded-full px-3.5 py-2 text-[11px] whitespace-nowrap text-slate-300 sm:self-auto"
        >
          <span className={`live-dot ${securityArmed ? 'text-amber-300' : 'text-emerald-300'}`} />
          {securityArmed ? '全屋布防警戒中' : '摄像头 4 路在线'}
        </span>
      </header>

      {/* 安防模式：布防 / 撤防 */}
      <section
        className="glass glass-glow p-5 sm:p-6"
        data-security-mode={securityArmed ? 'armed' : 'disarmed'}
        style={{ '--glow-rgb': accentRgb } as CSSProperties}
      >
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span
              className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border transition-all duration-500"
              style={{
                backgroundImage: `linear-gradient(135deg, rgba(${accentRgb},0.26) 0%, rgba(${accentRgb},0.06) 100%)`,
                borderColor: `rgba(${accentRgb},0.34)`,
                color: accentColor,
                boxShadow: `0 0 34px -10px rgba(${accentRgb},0.65)`,
              }}
            >
              {securityArmed ? (
                <ShieldCheck size={25} strokeWidth={1.9} />
              ) : (
                <ShieldOff size={25} strokeWidth={1.9} />
              )}
            </span>

            <div className="min-w-0">
              <p className="text-[11px] tracking-[0.18em] text-slate-500 uppercase">
                Security Mode · 安防模式
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                <h2 className="text-[22px] leading-tight font-semibold tracking-tight text-white">
                  全屋安防
                </h2>
                <span
                  data-security-mode-label
                  className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] leading-none font-medium"
                  style={{
                    borderColor: `rgba(${accentRgb},0.3)`,
                    backgroundColor: `rgba(${accentRgb},0.1)`,
                    color: accentColor,
                  }}
                >
                  {securityArmed ? '布防中' : '已撤防'}
                </span>
              </div>
              <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-slate-400">
                {securityArmed
                  ? '全屋进入警戒状态：4 路摄像头开启移动侦测，画面叠加警戒标记；检测到异常移动将立即在出入记录中提醒。'
                  : '当前处于撤防状态：摄像头保持常规监控，不触发入侵警戒。离家或睡前建议切换为布防。'}
              </p>

              <div className="mt-3.5 flex flex-wrap gap-2">
                <span className="tnum glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] leading-none text-slate-300">
                  <Cctv size={12} strokeWidth={2.1} className="text-emerald-300" />
                  摄像头 4 / 4 在线
                </span>
                <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] leading-none text-slate-300">
                  <Lock size={12} strokeWidth={2.1} className={locked ? 'text-emerald-300' : 'text-amber-300'} />
                  门锁 {locked ? '已上锁' : '已解锁'}
                </span>
                <span className="tnum glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] leading-none text-slate-300">
                  <ShieldAlert
                    size={12}
                    strokeWidth={2.1}
                    className={abnormalCount > 0 ? 'text-rose-300' : 'text-slate-400'}
                  />
                  异常记录 {abnormalCount} 条
                </span>
              </div>
            </div>
          </div>

          {/* 布防 / 撤防分段切换 */}
          <div
            role="group"
            aria-label="安防模式切换"
            className="glass-chip grid shrink-0 grid-cols-2 gap-1 self-stretch rounded-[18px] p-1.5 lg:self-center"
          >
            <button
              type="button"
              data-arm-option="disarmed"
              aria-pressed={!securityArmed}
              onClick={() => setSecurityArmed(false)}
              className={`relative flex items-center justify-center gap-2 rounded-[13px] px-5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                !securityArmed ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {!securityArmed && (
                <motion.span
                  layoutId="security-mode-thumb"
                  className="absolute inset-0 rounded-[13px] border"
                  style={{
                    backgroundImage:
                      'linear-gradient(135deg, rgba(var(--rgb-success),0.24) 0%, rgba(var(--rgb-accent-amber),0.14) 100%)',
                    borderColor: 'rgba(var(--rgb-success),0.36)',
                    boxShadow:
                      'inset 0 1px 0 rgba(255,255,255,0.08), 0 12px 28px -18px rgba(var(--rgb-success),0.8)',
                  }}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <ShieldOff
                size={16}
                strokeWidth={2}
                className="relative"
                style={{ color: !securityArmed ? 'var(--success-soft)' : undefined }}
              />
              <span className="relative">撤防</span>
            </button>

            <button
              type="button"
              data-arm-option="armed"
              aria-pressed={securityArmed}
              onClick={() => setSecurityArmed(true)}
              className={`relative flex items-center justify-center gap-2 rounded-[13px] px-5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                securityArmed ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {securityArmed && (
                <motion.span
                  layoutId="security-mode-thumb"
                  className="absolute inset-0 rounded-[13px] border"
                  style={{
                    backgroundImage:
                      'linear-gradient(135deg, rgba(var(--rgb-accent-amber),0.26) 0%, rgba(var(--rgb-accent-clay),0.16) 100%)',
                    borderColor: 'rgba(var(--rgb-accent-amber),0.4)',
                    boxShadow:
                      'inset 0 1px 0 rgba(255,255,255,0.08), 0 12px 28px -18px rgba(var(--rgb-accent-amber),0.85)',
                  }}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <ShieldCheck
                size={16}
                strokeWidth={2}
                className="relative"
                style={{ color: securityArmed ? 'var(--accent-honey)' : undefined }}
              />
              <span className="relative">布防</span>
            </button>
          </div>
        </div>
      </section>

      {/* 摄像头墙 + 右侧门锁与出入记录 */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_390px] xl:gap-6">
        {/* 摄像头墙 */}
        <section aria-label="摄像头墙">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-[17px] font-semibold tracking-tight text-white sm:text-lg">
                  摄像头墙
                </h3>
                <span className="tnum rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-400">
                  4 路 · 1080P
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                本地生成的模拟画面 · 点击任意一路放大查看
              </p>
            </div>

            <span
              className="glass-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] leading-none whitespace-nowrap"
              style={
                securityArmed
                  ? {
                      borderColor: 'rgba(var(--rgb-accent-amber),0.32)',
                      backgroundColor: 'rgba(var(--rgb-accent-amber),0.09)',
                      color: 'var(--accent-honey)',
                    }
                  : { color: 'var(--warm-muted)' }
              }
            >
              <span className={`live-dot scale-90 ${securityArmed ? 'text-amber-300' : 'text-emerald-300'}`} />
              {securityArmed ? '警戒布防中 · 移动侦测开启' : '常规监控中'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {CAMERAS.map((camera, index) => (
              <motion.div
                key={camera.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(index * 0.06, 0.24),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="min-w-0"
              >
                <button
                  type="button"
                  onClick={() => setZoomCamId(camera.id)}
                  aria-label={`放大查看${camera.name}摄像头画面`}
                  data-cam-tile={camera.id}
                  data-cam-armed={securityArmed}
                  className="cam-tile group relative aspect-video w-full overflow-hidden rounded-[20px] border border-white/[0.08] bg-[var(--cam-bg)] text-left"
                >
                  <CameraFeed camera={camera} armed={securityArmed} stamp={clock.stamp} index={index} />

                  {/* 悬停提示 */}
                  <span className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[var(--ink-deep)]/25 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-white">
                      <Maximize2 size={13} strokeWidth={2.2} />
                      点击放大查看
                    </span>
                  </span>
                </button>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 右侧：门锁状态 + 出入记录 */}
        <div className="space-y-4 xl:space-y-6">
          {/* 门锁状态卡 */}
          <motion.section
            className="glass glass-glow p-5"
            data-lock-card
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            style={{ '--glow-rgb': locked ? 'var(--rgb-success)' : 'var(--rgb-accent-amber)' } as CSSProperties}
          >
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border transition-all duration-500"
                    style={
                      locked
                        ? {
                            backgroundImage:
                              'linear-gradient(135deg, rgba(var(--rgb-success),0.24) 0%, rgba(var(--rgb-success),0.05) 100%)',
                            borderColor: 'rgba(var(--rgb-success),0.32)',
                            color: 'var(--success)',
                            boxShadow: '0 0 28px -8px rgba(var(--rgb-success),0.6)',
                          }
                        : {
                            backgroundImage:
                              'linear-gradient(135deg, rgba(var(--rgb-accent-amber),0.24) 0%, rgba(var(--rgb-accent-amber),0.05) 100%)',
                            borderColor: 'rgba(var(--rgb-accent-amber),0.34)',
                            color: 'var(--accent-amber)',
                            boxShadow: '0 0 28px -8px rgba(var(--rgb-accent-amber),0.6)',
                          }
                    }
                  >
                    {locked ? (
                      <Lock size={19} strokeWidth={2} />
                    ) : (
                      <LockOpen size={19} strokeWidth={2} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] tracking-[0.18em] text-slate-500 uppercase">
                      智能门锁 · 玄关
                    </p>
                    <p
                      data-lock-status={locked ? 'locked' : 'unlocked'}
                      className="mt-1 truncate text-[15px] leading-tight font-semibold text-white"
                      style={!locked ? { color: 'var(--accent-honey)' } : undefined}
                    >
                      {locked ? '已上锁 · 门户安全' : '已解锁 · 请留意门户'}
                    </p>
                  </div>
                </div>
                <span className="tnum glass-chip inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 font-mono text-[11px] leading-none text-slate-300">
                  <BatteryMedium size={13} strokeWidth={2.1} className="text-emerald-300" />
                  {battery}%
                </span>
              </div>

              <p className="mt-3.5 text-[12px] leading-relaxed text-slate-400">
                {locked
                  ? '门锁处于安全状态。解锁需在门锁控制内二次确认，解锁后会立即在下方时间线顶部新增一条记录。'
                  : '门锁当前已解锁。离开时请及时上锁；在门锁控制中重新上锁后，也会自动记入出入记录。'}
              </p>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => openDeviceDetail('entry-lock')}
                data-open-lock-detail
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.09] bg-white/[0.04] px-4 py-3 text-sm font-medium text-slate-100 transition-colors duration-200 hover:border-white/[0.16] hover:bg-white/[0.08]"
              >
                <Lock size={15} strokeWidth={2.1} />
                打开门锁控制
                <ArrowUpRight size={14} strokeWidth={2.2} className="text-slate-500" />
              </motion.button>
            </div>
          </motion.section>

          {/* 出入记录时间线 */}
          <motion.section
            className="glass p-5"
            data-entry-timeline
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 text-[17px] leading-tight font-semibold tracking-tight text-white">
                  <Clock size={16} strokeWidth={2.1} className="text-emerald-300" />
                  门锁与出入记录
                </h3>
                <p className="mt-1.5 text-xs text-slate-500">
                  与门锁状态实时联动 · 最新记录在最上方
                </p>
              </div>
              <span className="tnum shrink-0 rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-400">
                {entryLogs.length} 条
              </span>
            </div>

            <EntryTimeline logs={entryLogs} />
          </motion.section>
        </div>
      </div>

      {/* 摄像头放大查看 */}
      <AnimatePresence>
        {zoomCam && (
          <motion.div
            key="cam-zoom"
            className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="absolute inset-0 bg-[var(--ink-deep)]/65 backdrop-blur-[6px]"
              onClick={() => setZoomCamId(null)}
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${zoomCam.name}摄像头放大画面`}
              data-cam-modal={zoomCam.id}
              className="glass-overlay relative w-full max-w-[980px] overflow-hidden rounded-[26px] p-4 sm:p-5"
              initial={{ scale: 0.94, y: 14, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 10, opacity: 0, transition: { duration: 0.18, ease: 'easeOut' } }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            >
              <div className="mb-3.5 flex items-center justify-between gap-3 px-1">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px] border border-emerald-300/25 bg-emerald-400/[0.1] text-emerald-300">
                    <Cctv size={18} strokeWidth={2.1} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] tracking-[0.2em] text-slate-500 uppercase">
                      Live View · {zoomCam.code}
                    </p>
                    <h3 className="mt-0.5 truncate text-[18px] leading-tight font-semibold tracking-tight text-white">
                      {zoomCam.name} · {zoomCam.area}
                    </h3>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {securityArmed && (
                    <span className="hidden items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/10 px-2.5 py-1.5 text-[11px] leading-none font-medium text-amber-200 sm:inline-flex">
                      <ShieldAlert size={12} strokeWidth={2.2} />
                      警戒布防中
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setZoomCamId(null)}
                    aria-label="关闭放大画面"
                    data-cam-close
                    autoFocus
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-300 transition-colors duration-200 hover:border-white/[0.16] hover:bg-white/[0.08] hover:text-white"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              <div className="relative aspect-video overflow-hidden rounded-[18px] border border-white/[0.08]">
                <CameraFeed
                  camera={zoomCam}
                  armed={securityArmed}
                  stamp={clock.stamp}
                  index={CAMERAS.findIndex((camera) => camera.id === zoomCam.id)}
                  detail
                />
              </div>

              <p className="mt-3.5 text-center text-[11px] text-slate-500">
                画面为本地生成的模拟监控影像 · 按 Esc 或点击空白处关闭
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
