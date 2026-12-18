import { motion } from 'framer-motion';
import { Check, ChevronRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { SCENES } from '../../data/scenes';
import { useHomeStore } from '../../store/useHomeStore';
import type { SceneDef } from '../../types/home';

interface SceneQuickBarProps {
  onApplied: (scene: SceneDef, changed: number) => void;
}

/** 场景快捷区：回家 / 离家 / 影院 / 睡眠 / 晨起，点击立即联动对应设备 */
export function SceneQuickBar({ onApplied }: SceneQuickBarProps) {
  const activeScene = useHomeStore((state) => state.activeScene);
  const applyScene = useHomeStore((state) => state.applyScene);

  const handleApply = (scene: SceneDef) => {
    const changed = applyScene(scene.id);
    onApplied(scene, changed);
  };

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {SCENES.map((scene, index) => {
        const active = activeScene === scene.id;
        const Icon = scene.icon;

        return (
          <motion.div
            key={scene.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.4,
              delay: Math.min(index * 0.05, 0.25),
              ease: [0.22, 1, 0.36, 1],
            }}
            className={scene.id === 'morning' ? 'col-span-2 sm:col-span-1' : ''}
          >
            <motion.button
              type="button"
              onClick={() => handleApply(scene)}
              aria-pressed={active}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className="scene-tile group relative flex h-full w-full flex-col items-start overflow-hidden rounded-[20px] p-4 text-left"
              data-scene={scene.id}
              data-active={active}
              style={{ '--scene-rgb': scene.rgb } as CSSProperties}
            >
              <span className="relative flex w-full items-start justify-between">
                <span
                  className="grid h-11 w-11 place-items-center rounded-2xl border transition-all duration-300"
                  style={
                    active
                      ? {
                          backgroundImage: `linear-gradient(135deg, ${scene.from}, ${scene.to})`,
                          borderColor: 'rgba(255,255,255,0.22)',
                          color: 'var(--ink)',
                          boxShadow: `0 10px 28px -8px rgba(${scene.rgb},0.8)`,
                        }
                      : {
                          backgroundColor: `rgba(${scene.rgb},0.1)`,
                          borderColor: `rgba(${scene.rgb},0.18)`,
                          color: scene.to,
                        }
                  }
                >
                  <Icon size={20} strokeWidth={2.1} />
                </span>

                {active ? (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 480, damping: 26 }}
                    className="flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold"
                    style={{ backgroundColor: `rgba(${scene.rgb},0.18)`, color: scene.to }}
                  >
                    <Check size={11} strokeWidth={2.6} />
                    当前
                  </motion.span>
                ) : (
                  <ChevronRight
                    size={16}
                    strokeWidth={2}
                    className="mt-1 text-slate-600 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-slate-300"
                  />
                )}
              </span>

              <span className="relative mt-3.5 text-[15px] font-semibold tracking-tight text-white">
                {scene.name}
              </span>
              <span className="relative mt-1 text-[11.5px] leading-relaxed text-slate-400">
                {scene.tagline}
              </span>
            </motion.button>
          </motion.div>
        );
      })}
    </div>
  );
}
