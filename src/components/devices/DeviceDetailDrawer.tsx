import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, ShieldAlert, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';
import { getDeviceIcon } from '../../data/devices';
import {
  DEVICE_TYPE_LABEL,
  getDeviceAccent,
  getDeviceStatus,
  isDeviceActive,
} from '../../lib/home';
import { useHomeStore } from '../../store/useHomeStore';
import type { Device } from '../../types/home';
import { Toggle } from '../ui/Toggle';
import { DeviceDetailControls } from './DeviceDetailControls';

/**
 * 设备详情右侧抽屉（全局挂载，总览 / 房间页的所有设备卡片都可打开）。
 * - 状态直接读写同一个 Zustand store，改动即时同步到所有页面
 * - 门锁解锁（无论是总开关还是抽屉内按钮）都需要二次确认
 */
export function DeviceDetailDrawer() {
  const detailDeviceId = useHomeStore((state) => state.detailDeviceId);
  const device = useHomeStore(
    (state) => state.devices.find((item) => item.id === state.detailDeviceId) ?? null,
  );
  const closeDeviceDetail = useHomeStore((state) => state.closeDeviceDetail);
  const toggleDevice = useHomeStore((state) => state.toggleDevice);
  const patchDevice = useHomeStore((state) => state.patchDevice);

  const [confirmUnlock, setConfirmUnlock] = useState(false);
  const panelRef = useRef<HTMLElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  // 打开时锁定页面滚动并移动焦点；关闭时恢复
  useEffect(() => {
    if (!detailDeviceId) return;

    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setConfirmUnlock(false);

    const focusTimer = window.setTimeout(() => panelRef.current?.focus(), 40);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      lastFocusedRef.current?.focus?.();
    };
  }, [detailDeviceId]);

  // Esc：优先关闭二次确认弹窗，其次关闭抽屉
  useEffect(() => {
    if (!detailDeviceId) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (confirmUnlock) {
        setConfirmUnlock(false);
        return;
      }
      closeDeviceDetail();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [detailDeviceId, confirmUnlock, closeDeviceDetail]);

  const handleToggle = (target: Device) => {
    if (target.type === 'lock') {
      if (target.locked) {
        setConfirmUnlock(true);
        return;
      }
      patchDevice(target.id, { locked: true });
      return;
    }
    toggleDevice(target.id);
  };

  return (
    <>
      <AnimatePresence>
        {device && (
          <motion.div
            key="device-detail-backdrop"
            data-drawer-backdrop
            className="fixed inset-0 z-50 bg-[var(--ink-deep)]/65 backdrop-blur-[6px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDeviceDetail}
          />
        )}
        {device && (
          <motion.aside
            key="device-detail-panel"
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="device-detail-title"
            data-device-drawer={device.id}
            className="glass-overlay fixed inset-y-0 right-0 z-50 flex w-full max-w-[470px] flex-col overflow-hidden outline-none sm:m-3 sm:h-[calc(100%-1.5rem)] sm:rounded-[26px]"
            initial={{ x: '104%', opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{
              x: '104%',
              opacity: 0.5,
              transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] },
            }}
            transition={{ type: 'spring', stiffness: 340, damping: 36, mass: 0.9 }}
          >
            <DrawerPanel
              device={device}
              onClose={closeDeviceDetail}
              onToggle={() => handleToggle(device)}
              onRequestUnlock={() => setConfirmUnlock(true)}
            />
          </motion.aside>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {device && confirmUnlock && (
          <UnlockConfirmDialog
            key="unlock-confirm"
            deviceName={device.name}
            onCancel={() => setConfirmUnlock(false)}
            onConfirm={() => {
              patchDevice(device.id, { locked: false });
              setConfirmUnlock(false);
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------- 抽屉内容 ------------------------------- */

interface DrawerPanelProps {
  device: Device;
  onClose: () => void;
  onToggle: () => void;
  onRequestUnlock: () => void;
}

function DrawerPanel({ device, onClose, onToggle, onRequestUnlock }: DrawerPanelProps) {
  const accent = getDeviceAccent(device);
  const Icon = getDeviceIcon(device);
  const active = isDeviceActive(device);
  const attention = device.type === 'lock' && device.locked === false;
  const highlighted = active || attention;
  const status = getDeviceStatus(device);
  const checked = device.type === 'lock' ? Boolean(device.locked) : active;

  const powerLabel =
    device.type === 'lock'
      ? '门锁'
      : device.type === 'curtain'
        ? '开合'
        : device.type === 'speaker'
          ? '播放'
          : device.type === 'robot'
            ? '清扫'
            : '电源';

  let toggleLabel: string;
  if (device.type === 'lock') {
    toggleLabel = checked ? '解锁门锁（需二次确认）' : '上锁门锁';
  } else if (device.type === 'curtain') {
    toggleLabel = checked ? `关闭${device.name}` : `打开${device.name}`;
  } else if (device.type === 'robot') {
    toggleLabel = checked ? '暂停清扫' : '开始清扫';
  } else if (device.type === 'speaker') {
    toggleLabel = checked ? '暂停播放' : '播放';
  } else {
    toggleLabel = checked ? `关闭${device.name}` : `开启${device.name}`;
  }

  return (
    <div
      className="relative flex h-full flex-col"
      style={{ '--glow-rgb': accent.rgb } as CSSProperties}
    >
      {/* 顶部柔光 */}
      <div
        className="pointer-events-none absolute -top-20 -left-14 h-56 w-56 rounded-full"
        style={{
          background: `radial-gradient(circle, rgba(${accent.rgb},0.2) 0%, transparent 68%)`,
        }}
      />

      {/* 头部：图标 / 类型 / 名称 / 房间 / 关闭 */}
      <div className="relative border-b border-white/[0.06] px-6 pt-5 pb-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <span
              className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl border transition-all duration-500"
              style={
                highlighted
                  ? {
                      backgroundImage: `linear-gradient(135deg, rgba(${accent.rgb},0.28) 0%, rgba(${accent.rgb},0.08) 100%)`,
                      borderColor: `rgba(${accent.rgb},0.36)`,
                      color: accent.from,
                      boxShadow: `0 0 28px -6px rgba(${accent.rgb},0.6), inset 0 1px 0 rgba(255,255,255,0.12)`,
                    }
                  : {
                      backgroundColor: 'rgba(255,255,255,0.035)',
                      borderColor: 'rgba(255,255,255,0.07)',
                      color: 'var(--warm-muted)',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)',
                    }
              }
            >
              <Icon size={24} strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-medium tracking-[0.2em] text-slate-500 uppercase">
                {DEVICE_TYPE_LABEL[device.type]}
              </p>
              <h2
                id="device-detail-title"
                className="mt-1.5 truncate text-[22px] leading-tight font-semibold tracking-tight text-white"
              >
                {device.name}
              </h2>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs leading-none text-slate-500">
                <MapPin size={12} strokeWidth={2} />
                {device.room}
                {device.featured && (
                  <span className="ml-0.5 rounded-md border border-white/[0.07] bg-white/[0.04] px-1.5 py-0.5 text-[10px] leading-none text-slate-400">
                    常用
                  </span>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭设备详情"
            data-drawer-close
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-300 transition-colors duration-200 hover:border-white/[0.16] hover:bg-white/[0.08] hover:text-white"
          >
            <X size={17} />
          </button>
        </div>
      </div>

      {/* 状态 + 总开关 */}
      <div className="relative px-6 pt-5">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="relative flex h-2 w-2 shrink-0">
              {highlighted && (
                <span
                  className="absolute inset-0 animate-ping rounded-full opacity-60"
                  style={{ backgroundColor: accent.from }}
                />
              )}
              <span
                className="relative h-2 w-2 rounded-full transition-colors duration-300"
                style={{
                  backgroundColor: highlighted ? accent.from : 'var(--warm-faint)',
                  boxShadow: highlighted ? `0 0 10px rgba(${accent.rgb},0.9)` : 'none',
                }}
              />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] tracking-[0.16em] text-slate-500 uppercase">{powerLabel}</p>
              <p
                data-detail-status
                className="mt-0.5 truncate text-[13px] font-medium text-slate-100"
                style={attention ? { color: 'var(--accent-honey)' } : undefined}
              >
                {status}
              </p>
            </div>
          </div>

          <Toggle
            checked={checked}
            onChange={onToggle}
            label={toggleLabel}
            from={accent.from}
            to={accent.to}
            rgb={accent.rgb}
          />
        </div>

        {device.type === 'lock' && checked && (
          <p className="mt-2 flex items-center gap-1.5 px-1 text-[11px] text-slate-500">
            <ShieldAlert size={12} className="text-amber-300/80" />
            解锁门锁前需要二次确认，避免误触
          </p>
        )}
      </div>

      {/* 设备类型专属控制 */}
      <div className="relative flex-1 overflow-y-auto px-6 py-6">
        <DeviceDetailControls
          key={device.id}
          device={device}
          accent={accent}
          onRequestUnlock={onRequestUnlock}
        />
      </div>

      {/* 底部提示 */}
      <div className="relative border-t border-white/[0.06] px-6 py-3.5">
        <p className="text-center text-[11px] text-slate-600">
          改动即时同步至总览、房间与场景页 · 按 Esc 关闭
        </p>
      </div>
    </div>
  );
}

/* ----------------------------- 解锁二次确认弹窗 ---------------------------- */

interface UnlockConfirmDialogProps {
  deviceName: string;
  onCancel: () => void;
  onConfirm: () => void;
}

function UnlockConfirmDialog({ deviceName, onCancel, onConfirm }: UnlockConfirmDialogProps) {
  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div
        className="absolute inset-0 bg-[var(--ink-deep)]/65 backdrop-blur-[6px]"
        onClick={onCancel}
        aria-hidden="true"
      />
      <motion.div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="unlock-confirm-title"
        aria-describedby="unlock-confirm-desc"
        data-unlock-confirm
        className="glass-overlay relative w-full max-w-[360px] overflow-hidden rounded-[24px] p-6"
        initial={{ scale: 0.92, y: 12, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 8, opacity: 0, transition: { duration: 0.16, ease: 'easeOut' } }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      >
        <div
          className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(var(--rgb-accent-amber),0.2) 0%, transparent 68%)',
          }}
        />
        <div className="relative">
          <span className="grid h-12 w-12 place-items-center rounded-2xl border border-amber-300/30 bg-amber-400/[0.12] text-amber-300 shadow-[0_0_28px_-8px_rgba(var(--rgb-accent-amber),0.7)]">
            <ShieldAlert size={22} strokeWidth={2} />
          </span>
          <h3
            id="unlock-confirm-title"
            className="mt-4 text-[18px] font-semibold tracking-tight text-white"
          >
            确认解锁{deviceName}？
          </h3>
          <p id="unlock-confirm-desc" className="mt-2 text-[13px] leading-relaxed text-slate-400">
            解锁后门户将失去防护，请确认门外情况安全，并在离开时及时重新上锁。
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              data-unlock-cancel
              autoFocus
              className="rounded-2xl border border-white/[0.09] bg-white/[0.04] px-4 py-3 text-sm font-medium text-slate-200 transition-colors duration-200 hover:bg-white/[0.08]"
            >
              取消
            </button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={onConfirm}
              data-unlock-confirm-btn
              className="rounded-2xl bg-linear-to-r from-[var(--accent-amber)] to-[var(--accent-clay)] px-4 py-3 text-sm font-semibold text-[var(--ink)] shadow-[0_14px_34px_-14px_rgba(var(--rgb-accent-amber),0.9)]"
            >
              确认解锁
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
