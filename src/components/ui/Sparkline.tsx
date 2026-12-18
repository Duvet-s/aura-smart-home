import { motion } from 'framer-motion';

interface SparklineProps {
  data: number[];
  rgb: string;
  id: string;
  className?: string;
}

const WIDTH = 120;
const HEIGHT = 36;
const PAD = 4;

/** 迷你趋势折线：面积渐变 + 呼吸末端圆点，随 3 秒模拟数据平滑更新 */
export function Sparkline({ data, rgb, id, className }: SparklineProps) {
  if (data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;

  const points = data.map((value, index) => {
    const x = PAD + (index / (data.length - 1)) * (WIDTH - PAD * 2);
    const y = HEIGHT - PAD - ((value - min) / span) * (HEIGHT - PAD * 2);
    return [x, y] as const;
  });

  const line = points
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(' ');
  const first = points[0];
  const last = points[points.length - 1];
  const area = `${line} L ${last[0].toFixed(2)} ${HEIGHT} L ${first[0].toFixed(2)} ${HEIGHT} Z`;
  const fillId = `spark-fill-${id}`;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className={className ?? 'h-9 w-full'}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={`rgb(${rgb})`} stopOpacity="0.32" />
          <stop offset="100%" stopColor={`rgb(${rgb})`} stopOpacity="0" />
        </linearGradient>
      </defs>

      <motion.path
        d={area}
        fill={`url(#${fillId})`}
        initial={false}
        animate={{ d: area }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke={`rgb(${rgb})`}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={false}
        animate={{ d: line }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
      <motion.circle
        cx={last[0]}
        cy={last[1]}
        r="2.6"
        fill="#ffffff"
        stroke={`rgb(${rgb})`}
        strokeWidth="1.6"
        vectorEffect="non-scaling-stroke"
        initial={false}
        animate={{ cx: last[0], cy: last[1] }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
    </svg>
  );
}
