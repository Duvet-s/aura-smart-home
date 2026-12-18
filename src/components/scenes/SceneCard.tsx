import { motion } from 'framer-motion';
import { Check, Zap } from 'lucide-react';
import type { CSSProperties } from 'react';
import { getDeviceIcon } from '../../data/devices';
import { describeScenePatch, getDeviceAccent } from '../../lib/home';
import type { Device, SceneDef } from '../../types/home';

interface SceneCardProps {
  scene: SceneDef;
  index: number;
  devices: Device[];
  active: boolean;
  /** 最后一张卡片在宽屏下横跨两列，平衡网格 */
  wide?: boolean;
  onApply: (scene: SceneDef) => void;
}

/** 场景页的大卡片：场景说明 + 完整联动设备清单（设备名 → 目标状态）+ 启用按钮 */
export function SceneCard({ scene, index, devices, active, wide = false, onApply }: SceneCardProps) {
  const Icon = scene.icon;
  const deviceMap = new Map(devices.map((device) => [device.id, device]));
  const entries = Object.entries(scene.patches).flatMap(([id, patch]) => {
    const device = deviceMap.get(id);
    if (!device) return [];
    return [{ device, target: describeScenePatch(device, patch) }];
  });

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.06, 0.3),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`scene-tile relative flex flex-col overflow-hidden rounded-[20px] p-5 sm:p-6 ${
        wide ? 'xl:col-span-2' : ''
      }`}
      data-scene-card={scene.id}
      data-active={active}
      style={{ '--scene-rgb': scene.rgb } as CSSProperties}
    >
      {/* 头部：图标 + 名称 + 激活状态 */}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl border transition-all duration-300"
            style={
              active
                ? {
                    backgroundImage: `linear-gradient(135deg, ${scene.from}, ${scene.to})`,
                    borderColor: 'rgba(255,255,255,0.22)',
                    color: 'var(--ink)',
                    boxShadow: `0 12px 30px -8px rgba(${scene.rgb},0.8)`,
                  }
                : {
                    backgroundColor: `rgba(${scene.rgb},0.1)`,
                    borderColor: `rgba(${scene.rgb},0.18)`,
                    color: scene.to,
                  }
            }
          >
            <Icon size={24} strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-medium tracking-[0.22em] text-slate-500 uppercase">
              场景 0{index + 1}
            </p>
            <h2 className="mt-1 text-[20px] leading-tight font-semibold tracking-tight text-white sm:text-[22px]">
              {scene.name}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">{scene.tagline}</p>
          </div>
        </div>

        {active ? (
          <span
            className="flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold"
            style={{
              borderColor: `rgba(${scene.rgb},0.32)`,
              backgroundColor: `rgba(${scene.rgb},0.14)`,
              color: scene.to,
            }}
          >
            <span className="live-dot scale-90" />
            当前激活
          </span>
        ) : (
          <span className="shrink-0 rounded-full border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-500">
            未启用
          </span>
        )}
      </div>

      {/* 场景说明 */}
      <p className="relative z-10 mt-4 text-[13px] leading-relaxed text-slate-300">
        {scene.summary}
      </p>

      {/* 联动设备清单 */}
      <div className="relative z-10 mt-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-medium tracking-[0.16em] text-slate-500 uppercase">
            联动设备
          </p>
          <span className="tnum font-mono text-[11px] text-slate-500">{entries.length} 台</span>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {entries.map(({ device, target }) => {
            const deviceAccent = getDeviceAccent(device);
            const DeviceIcon = getDeviceIcon(device);

            return (
              <span
                key={device.id}
                data-scene-device={device.id}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.03] py-1.5 pr-2.5 pl-2 text-[11.5px] leading-none"
              >
                <DeviceIcon size={13} strokeWidth={2} style={{ color: deviceAccent.from }} />
                <span className="font-medium text-slate-200">{device.name}</span>
                <span className="text-slate-500">{target}</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* 底部：启用按钮 */}
      <div className="relative z-10 mt-auto flex items-center justify-between gap-3 pt-6">
        <p className="text-[11px] leading-relaxed text-slate-500">
          启用后立即联动上述设备，仍可单独微调
        </p>
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.96 }}
          aria-pressed={active}
          data-scene-apply={scene.id}
          onClick={() => onApply(scene)}
          className={`inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold transition-all duration-300 ${
            active
              ? 'text-[var(--ink)]'
              : 'border border-white/10 bg-white/[0.05] text-white hover:border-white/20 hover:bg-white/[0.09]'
          }`}
          style={
            active
              ? {
                  backgroundImage: `linear-gradient(135deg, ${scene.from}, ${scene.to})`,
                  boxShadow: `0 12px 30px -12px rgba(${scene.rgb},0.9)`,
                }
              : undefined
          }
        >
          {active ? <Check size={15} strokeWidth={2.6} /> : <Zap size={14} strokeWidth={2.2} />}
          {active ? '已启用' : '启用'}
        </motion.button>
      </div>
    </motion.article>
  );
}
