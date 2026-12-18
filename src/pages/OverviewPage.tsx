import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DeviceGrid } from '../components/overview/DeviceGrid';
import { SceneQuickBar } from '../components/overview/SceneQuickBar';
import { SceneToast, type SceneToastData } from '../components/overview/SceneToast';
import { StatusOverview } from '../components/overview/StatusOverview';
import { SCENES } from '../data/scenes';
import { getAqiLevel, isDeviceActive } from '../lib/home';
import { useHomeStore } from '../store/useHomeStore';
import type { SceneDef } from '../types/home';

const TOAST_DURATION_MS = 3600;

/** 总览页：全屋状态概览 + 场景快捷区 + 常用设备网格 */
export function OverviewPage() {
  const devices = useHomeStore((state) => state.devices);
  const metrics = useHomeStore((state) => state.metrics);
  const activeScene = useHomeStore((state) => state.activeScene);

  const [toast, setToast] = useState<SceneToastData | null>(null);
  const toastTimer = useRef<number | null>(null);
  const toastId = useRef(0);

  const activeCount = devices.filter(isDeviceActive).length;
  const activeSceneDef = SCENES.find((scene) => scene.id === activeScene) ?? null;
  const level = getAqiLevel(metrics.aqi);

  const handleSceneApplied = useCallback((scene: SceneDef, changed: number) => {
    toastId.current += 1;
    setToast({ id: toastId.current, scene, changed });
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), TOAST_DURATION_MS);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  return (
    <motion.div
      key="overview"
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
            Overview · 实时总览
          </p>
          <h1 className="mt-2.5 text-[26px] leading-tight font-semibold tracking-tight text-white sm:text-[32px]">
            全屋总览
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm leading-relaxed text-slate-400">
            <span className="flex items-center gap-x-2">
              <span className="whitespace-nowrap">{activeCount} 台设备活跃</span>
              <span className="whitespace-nowrap before:mr-2 before:text-slate-600 before:content-['·']">
                当前场景「{activeSceneDef?.name ?? '自定义'}」
              </span>
            </span>
            <span className="flex items-center gap-x-2">
              <span className="tnum whitespace-nowrap sm:before:mr-2 sm:before:text-slate-600 sm:before:content-['·']">
                室内 {metrics.temperature.toFixed(1)}°C
              </span>
              <span className="whitespace-nowrap before:mr-2 before:text-slate-600 before:content-['·']">
                空气{level.label}
              </span>
            </span>
          </p>
        </div>

        <span className="glass-chip flex items-center gap-2 self-start rounded-full px-3.5 py-2 text-[11px] whitespace-nowrap text-slate-400 sm:self-auto">
          <span className="live-dot text-emerald-300" />
          本地模拟数据 · 每 3 秒刷新
        </span>
      </header>

      {/* 全屋状态概览 */}
      <StatusOverview />

      {/* 场景快捷区 */}
      <section aria-labelledby="scenes-heading">
        <div className="mb-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="scenes-heading"
              className="text-[17px] font-semibold tracking-tight text-white sm:text-lg"
            >
              场景模式
            </h2>
            <span
              className="flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-300"
              data-active-scene-pill
              style={
                activeSceneDef
                  ? {
                      borderColor: `rgba(${activeSceneDef.rgb},0.32)`,
                      backgroundColor: `rgba(${activeSceneDef.rgb},0.12)`,
                      color: activeSceneDef.to,
                    }
                  : {
                      borderColor: 'rgba(255,255,255,0.08)',
                      backgroundColor: 'rgba(255,255,255,0.04)',
                      color: 'var(--warm-muted)',
                    }
              }
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor: activeSceneDef ? activeSceneDef.from : 'var(--warm-muted)',
                  boxShadow: activeSceneDef
                    ? `0 0 8px rgba(${activeSceneDef.rgb},0.9)`
                    : 'none',
                }}
              />
              {activeSceneDef ? `当前 · ${activeSceneDef.name}` : '当前 · 自定义'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            一键联动多台设备，切换后仍可单独微调任意设备
          </p>
        </div>

        <SceneQuickBar onApplied={handleSceneApplied} />
      </section>

      {/* 常用设备 */}
      <DeviceGrid />

      {/* 场景生效提示 */}
      <SceneToast toast={toast} />
    </motion.div>
  );
}
