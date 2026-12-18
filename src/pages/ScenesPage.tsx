import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { SceneCard } from '../components/scenes/SceneCard';
import { SceneToast, type SceneToastData } from '../components/overview/SceneToast';
import { SCENES } from '../data/scenes';
import { useHomeStore } from '../store/useHomeStore';
import type { SceneDef } from '../types/home';

const TOAST_DURATION_MS = 3600;

interface ActiveSceneStripProps {
  scene: SceneDef;
}

function ActiveSceneStrip({ scene }: ActiveSceneStripProps) {
  const Icon = scene.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="glass glass-glow p-4 sm:px-5"
      data-active-scene-strip={scene.id}
      style={{ '--glow-rgb': scene.rgb } as CSSProperties}
    >
      <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px]"
            style={{
              backgroundImage: `linear-gradient(135deg, ${scene.from}, ${scene.to})`,
              color: 'var(--ink)',
              boxShadow: `0 10px 26px -10px rgba(${scene.rgb},0.85)`,
            }}
          >
            <Icon size={19} strokeWidth={2.1} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white">
              「{scene.name}」场景正在生效
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{scene.summary}</p>
          </div>
        </div>
        <span className="shrink-0 self-start rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 text-[11px] whitespace-nowrap text-slate-400 sm:self-auto">
          可随时在总览或房间页微调设备
        </span>
      </div>
    </motion.div>
  );
}

/**
 * 场景页：五个场景的大卡片，完整列出每个场景会联动的设备与目标状态。
 * 点击「启用」通过同一个 store 的 applyScene 真实改变设备状态，并高亮当前激活场景。
 */
export function ScenesPage() {
  const devices = useHomeStore((state) => state.devices);
  const activeScene = useHomeStore((state) => state.activeScene);
  const applyScene = useHomeStore((state) => state.applyScene);

  const [toast, setToast] = useState<SceneToastData | null>(null);
  const toastTimer = useRef<number | null>(null);
  const toastId = useRef(0);

  const activeSceneDef = SCENES.find((scene) => scene.id === activeScene) ?? null;

  const handleApply = useCallback(
    (scene: SceneDef) => {
      const changed = applyScene(scene.id);
      toastId.current += 1;
      setToast({ id: toastId.current, scene, changed });
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setToast(null), TOAST_DURATION_MS);
    },
    [applyScene],
  );

  useEffect(
    () => () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  return (
    <motion.div
      key="scenes"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6 lg:space-y-8"
    >
      {/* 页头 + 当前激活场景 */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-medium tracking-[0.24em] text-cyan-200 uppercase">
            <span className="h-1 w-1 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(var(--rgb-accent-amber),0.9)]" />
            Scenes · 场景编排
          </p>
          <h1 className="mt-2.5 text-[26px] leading-tight font-semibold tracking-tight text-white sm:text-[32px]">
            场景
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            五个生活场景 · 一键联动全屋设备 · 启用后仍可单独微调
          </p>
        </div>

        <div
          data-active-scene-banner
          className="glass-chip flex items-center gap-2.5 self-start rounded-full px-3.5 py-2 text-xs whitespace-nowrap sm:self-auto"
          style={
            activeSceneDef
              ? {
                  borderColor: `rgba(${activeSceneDef.rgb},0.32)`,
                  color: activeSceneDef.to,
                }
              : undefined
          }
        >
          <span className="relative flex h-1.5 w-1.5 shrink-0">
            {activeSceneDef && (
              <span
                className="absolute inset-0 animate-ping rounded-full opacity-60"
                style={{ backgroundColor: activeSceneDef.from }}
              />
            )}
            <span
              className="relative h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: activeSceneDef ? activeSceneDef.from : 'var(--warm-muted)' }}
            />
          </span>
          <span className="text-slate-400">当前激活场景</span>
          <span className="font-semibold" data-active-scene-name>
            {activeSceneDef ? activeSceneDef.name : '自定义'}
          </span>
        </div>
      </header>

      {/* 当前激活场景摘要条 */}
      {activeSceneDef && <ActiveSceneStrip scene={activeSceneDef} />}

      {/* 五个场景大卡片 */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {SCENES.map((scene, index) => (
          <SceneCard
            key={scene.id}
            scene={scene}
            index={index}
            devices={devices}
            active={activeScene === scene.id}
            wide={scene.id === 'morning'}
            onApply={handleApply}
          />
        ))}
      </div>

      {/* 启用后的浮层提示 */}
      <SceneToast toast={toast} />
    </motion.div>
  );
}
