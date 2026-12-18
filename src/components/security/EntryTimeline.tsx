import { motion } from 'framer-motion';
import { ENTRY_METHOD_META } from '../../data/security';
import type { EntryLog } from '../../types/home';

interface EntryTimelineProps {
  logs: EntryLog[];
}

/** 门锁与出入记录时间线：最新记录在上，异常记录以红色标出 */
export function EntryTimeline({ logs }: EntryTimelineProps) {
  if (logs.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-12 text-center"
        data-entry-list
      >
        <p className="text-sm text-slate-400">暂时还没有出入记录</p>
        <p className="mt-1 text-xs text-slate-600">门锁解锁或上锁后，记录会自动出现在这里</p>
      </div>
    );
  }

  return (
    <ol className="space-y-2.5" data-entry-list>
      {logs.map((log, index) => {
        const meta = ENTRY_METHOD_META[log.method];
        const Icon = meta.icon;
        const abnormal = Boolean(log.abnormal);
        const rgb = abnormal ? 'var(--rgb-danger)' : meta.rgb;
        const color = abnormal ? 'var(--tag-danger)' : meta.color;
        const delay = Math.min(index * 0.035, 0.22);

        return (
          <motion.li
            key={log.id}
            layout
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              opacity: { duration: 0.3, delay, ease: [0.22, 1, 0.36, 1] },
              y: { type: 'spring', stiffness: 380, damping: 32, delay },
              layout: { type: 'spring', stiffness: 380, damping: 32 },
            }}
            data-entry-log={log.id}
            data-entry-abnormal={abnormal ? 'true' : 'false'}
            className={`relative flex items-start gap-3 rounded-2xl border px-3.5 py-3 ${
              abnormal
                ? 'border-rose-400/35 bg-rose-500/[0.09]'
                : 'border-white/[0.06] bg-white/[0.03]'
            }`}
          >
            <span
              className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border"
              style={{
                backgroundImage: `linear-gradient(135deg, rgba(${rgb},0.24) 0%, rgba(${rgb},0.06) 100%)`,
                borderColor: `rgba(${rgb},0.3)`,
                color,
              }}
            >
              <Icon size={16} strokeWidth={2.1} />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p
                  className={`text-[13px] leading-none font-medium ${
                    abnormal ? 'text-rose-100' : 'text-slate-100'
                  }`}
                >
                  {log.actor}
                </p>
                <span
                  className="inline-flex items-center rounded-full border px-1.5 py-0.5 text-[10px] leading-none"
                  style={{
                    borderColor: `rgba(${rgb},0.3)`,
                    backgroundColor: `rgba(${rgb},0.1)`,
                    color,
                  }}
                >
                  {meta.label}
                </span>
                {abnormal && (
                  <span className="inline-flex items-center rounded-full border border-rose-400/40 bg-rose-500/20 px-1.5 py-0.5 text-[10px] leading-none font-semibold text-rose-200">
                    异常
                  </span>
                )}
              </div>
              <p
                className={`mt-1.5 text-[12px] leading-relaxed ${
                  abnormal ? 'text-rose-200/80' : 'text-slate-400'
                }`}
              >
                {log.note}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p
                className={`tnum font-mono text-[13px] leading-none font-medium ${
                  abnormal ? 'text-rose-200' : 'text-slate-200'
                }`}
              >
                {log.time}
              </p>
              <p className="mt-1.5 text-[10px] leading-none text-slate-500">{log.date}</p>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
