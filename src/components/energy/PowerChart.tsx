import { motion } from 'framer-motion';
import { useEffect, useId, useRef, useState } from 'react';

interface PowerChartProps {
  /** 最近一段时间的功率采样（kW），最新的在数组末尾 */
  series: number[];
}

/** Catmull-Rom → 三次贝塞尔，得到平滑曲线路径 */
function buildSmoothPath(points: [number, number][]): string {
  if (points.length === 0) return '';
  let d = `M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;

  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }

  return d;
}

/**
 * 实时功率折线图（纯手写 SVG，无图表库）：
 * - 每 2 秒追加的采样点平滑过渡，形成向左滚动的效果
 * - 曲线下方渐变填充 + 当前值光点与参考虚线
 */
export function PowerChart({ series }: PowerChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(760);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const areaId = `power-area-${uid}`;
  const lineId = `power-line-${uid}`;

  // 跟随容器宽度重绘，保证文字与线条在任意屏幕上都保持 1:1 清晰度
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const update = () => setWidth(Math.max(280, Math.floor(element.clientWidth)));
    update();

    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  if (series.length < 2) {
    return <div ref={containerRef} className="h-[220px] w-full" />;
  }

  const height = width < 520 ? 230 : 280;
  const padTop = 20;
  const padBottom = 32;
  const padLeft = width < 420 ? 40 : 52;
  const padRight = 14;

  const rawMin = Math.min(...series);
  const rawMax = Math.max(...series);
  const padding = Math.max(0.12, (rawMax - rawMin) * 0.35);
  const lower = Math.max(0, Math.floor((rawMin - padding) * 10) / 10);
  let upper = Math.ceil((rawMax + padding) * 10) / 10;
  if (upper - lower < 0.4) upper = lower + 0.4;

  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;
  const bottom = height - padBottom;
  const lastIndex = series.length - 1;

  const points: [number, number][] = series.map((value, index) => [
    padLeft + (index / lastIndex) * innerW,
    padTop + (1 - (value - lower) / (upper - lower)) * innerH,
  ]);

  const linePath = buildSmoothPath(points);
  const firstPoint = points[0];
  const lastPoint = points[lastIndex];
  const areaPath = `${linePath} L ${lastPoint[0].toFixed(2)} ${bottom} L ${firstPoint[0].toFixed(2)} ${bottom} Z`;

  const yTicks = Array.from({ length: 4 }, (_, index) => {
    const ratio = index / 3;
    return {
      y: padTop + innerH * ratio,
      value: upper - (upper - lower) * ratio,
    };
  });

  const xTicks = [0, 1 / 3, 2 / 3, 1].map((ratio, index) => {
    const x = padLeft + innerW * ratio;
    const secondsAgo = Math.round(lastIndex * 2 * (1 - ratio));
    const label = index === 3 ? '现在' : `-${secondsAgo}s`;
    const anchor: 'start' | 'middle' | 'end' =
      index === 0 ? 'start' : index === 3 ? 'end' : 'middle';
    return { x, label, anchor };
  });

  const curveTransition = { duration: 1.15, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div ref={containerRef} className="w-full">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="block max-w-full"
        role="img"
        aria-label="实时功率曲线"
        data-power-chart
        data-power-last={series[lastIndex].toFixed(3)}
        data-power-points={series.length}
      >
        <defs>
          <linearGradient id={areaId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-amber)" stopOpacity="0.38" />
            <stop offset="55%" stopColor="var(--accent-amber)" stopOpacity="0.12" />
            <stop offset="100%" stopColor="var(--accent-amber)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={lineId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--accent-honey)" />
            <stop offset="55%" stopColor="var(--accent-amber)" />
            <stop offset="100%" stopColor="var(--accent-clay)" />
          </linearGradient>
        </defs>

        {/* 横向网格与纵轴刻度 */}
        {yTicks.map((tick) => (
          <g key={tick.value}>
            <line
              x1={padLeft}
              x2={width - padRight}
              y1={tick.y}
              y2={tick.y}
              stroke="rgba(255,255,255,0.07)"
              strokeDasharray="4 6"
            />
            <text
              x={padLeft - 9}
              y={tick.y + 3.5}
              textAnchor="end"
              fontSize="11"
              fill="var(--warm-muted)"
              fontFamily="var(--font-mono)"
            >
              {tick.value.toFixed(2)}
            </text>
          </g>
        ))}
        <text
          x={padLeft - 9}
          y={padTop - 8}
          textAnchor="end"
          fontSize="10"
          fill="var(--warm-faint)"
          fontFamily="var(--font-mono)"
        >
          kW
        </text>

        {/* 纵向参考线与时间刻度 */}
        {xTicks.map((tick, index) => (
          <g key={index}>
            {(index === 1 || index === 2) && (
              <line
                x1={tick.x}
                x2={tick.x}
                y1={padTop}
                y2={bottom}
                stroke="rgba(255,255,255,0.045)"
                strokeDasharray="4 6"
              />
            )}
            <text
              x={tick.x}
              y={height - 10}
              textAnchor={tick.anchor}
              fontSize="10"
              fill="var(--warm-muted)"
              fontFamily="var(--font-mono)"
            >
              {tick.label}
            </text>
          </g>
        ))}

        {/* 当前值参考线 */}
        <line
          x1={padLeft}
          x2={width - padRight}
          y1={lastPoint[1]}
          y2={lastPoint[1]}
          stroke="rgba(var(--rgb-accent-amber),0.28)"
          strokeDasharray="3 5"
        />

        {/* 曲线下方渐变填充 */}
        <motion.path
          d={areaPath}
          fill={`url(#${areaId})`}
          initial={false}
          animate={{ d: areaPath }}
          transition={curveTransition}
        />

        {/* 平滑曲线 */}
        <motion.path
          d={linePath}
          fill="none"
          stroke={`url(#${lineId})`}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ d: linePath }}
          transition={curveTransition}
          style={{ filter: 'drop-shadow(0 0 6px rgba(var(--rgb-accent-amber),0.55))' }}
        />

        {/* 当前值光点 */}
        <motion.circle
          cx={lastPoint[0]}
          cy={lastPoint[1]}
          r="10"
          fill="rgba(var(--rgb-accent-amber),0.18)"
          initial={false}
          animate={{ cx: lastPoint[0], cy: lastPoint[1] }}
          transition={curveTransition}
        />
        <motion.circle
          cx={lastPoint[0]}
          cy={lastPoint[1]}
          r="4.5"
          fill="var(--warm-white)"
          stroke="var(--accent-amber)"
          strokeWidth="2.5"
          initial={false}
          animate={{ cx: lastPoint[0], cy: lastPoint[1] }}
          transition={curveTransition}
          style={{ filter: 'drop-shadow(0 0 8px rgba(var(--rgb-accent-amber),0.9))' }}
        />
      </svg>
    </div>
  );
}
