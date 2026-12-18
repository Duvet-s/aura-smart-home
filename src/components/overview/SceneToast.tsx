import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { SceneDef } from '../../types/home';

export interface SceneToastData {
  id: number;
  scene: SceneDef;
  changed: number;
}

interface SceneToastProps {
  toast: SceneToastData | null;
}

/** 场景生效后的浮层提示：展示联动摘要与实际发生变化的设备数量 */
export function SceneToast({ toast }: SceneToastProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4 sm:justify-end sm:px-6">
      <AnimatePresence>
        {toast && <SceneToastCard key={toast.id} toast={toast} />}
      </AnimatePresence>
    </div>
  );
}

function SceneToastCard({ toast }: { toast: SceneToastData }) {
  const { scene, changed } = toast;
  const Icon = scene.icon;

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      className="glass pointer-events-auto flex w-full max-w-[400px] items-start gap-3.5 rounded-[20px] p-4"
      style={{
        borderColor: `rgba(${scene.rgb},0.28)`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 24px 60px -20px rgba(0,0,0,0.9), 0 0 44px -18px rgba(${scene.rgb},0.65)`,
      }}
    >
      <span
        className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px]"
        style={{
          backgroundImage: `linear-gradient(135deg, ${scene.from}, ${scene.to})`,
          color: 'var(--ink)',
          boxShadow: `0 10px 26px -10px rgba(${scene.rgb},0.85)`,
        }}
      >
        <Icon size={19} strokeWidth={2.2} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white">已切换至「{scene.name}」</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">{scene.summary}</p>
        <p className="tnum mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
          <Check size={12} strokeWidth={2.6} style={{ color: scene.to }} />
          {changed > 0 ? `本次联动 ${changed} 台设备` : '设备状态已与场景同步'}
        </p>
      </div>
    </motion.div>
  );
}
