import { Cctv, ShieldAlert } from 'lucide-react';
import { useId } from 'react';
import type { CameraDef, CameraSceneId } from '../../data/security';

interface CameraFeedProps {
  camera: CameraDef;
  armed: boolean;
  /** 由 useClock 提供的 YYYY-MM-DD HH:mm:ss 时间戳 */
  stamp: string;
  /** 用于错开每路画面的光影与扫描带相位 */
  index?: number;
  /** 放大查看模式（更大的叠加文字） */
  detail?: boolean;
}

/**
 * 一路模拟监控画面：场景由内联 SVG 绘制，叠加缓慢移动的光影、噪点、扫描线、
 * 扫描带、时间戳与 REC 指示；布防时叠加琥珀色警戒边框。
 * 不使用真实视频、外部图片或接口。
 */
export function CameraFeed({ camera, armed, stamp, index = 0, detail = false }: CameraFeedProps) {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[var(--cam-bg)]"
      data-cam-feed={camera.id}
    >
      <CameraScene scene={camera.scene} />

      {/* 缓慢移动的光影 */}
      <div
        className="cam-light"
        style={{
          animationDelay: `${-(index * 2.7)}s`,
          animationDuration: `${10 + (index % 3) * 2.5}s`,
        }}
      />
      {/* 滚动扫描带 */}
      <div
        className="cam-scanband absolute inset-x-0"
        style={{ animationDelay: `${-(index * 1.4)}s` }}
      />
      {/* 扫描线 / 噪点 / 暗角 */}
      <div className="cam-scanlines absolute inset-0" />
      <div className="cam-noise absolute inset-0" />
      <div className="cam-vignette absolute inset-0" />

      {/* 布防警戒：四角括号 + 中线 + 徽标 */}
      {armed && (
        <div className="cam-armed-frame pointer-events-none absolute inset-0" data-cam-armed-frame>
          <span className="absolute top-2 left-2 h-5 w-5 rounded-tl-lg border-t-2 border-l-2 border-amber-300/90" />
          <span className="absolute top-2 right-2 h-5 w-5 rounded-tr-lg border-t-2 border-r-2 border-amber-300/90" />
          <span className="absolute bottom-2 left-2 h-5 w-5 rounded-bl-lg border-b-2 border-l-2 border-amber-300/90" />
          <span className="absolute right-2 bottom-2 h-5 w-5 rounded-br-lg border-r-2 border-b-2 border-amber-300/90" />
          <span className="absolute inset-x-0 top-1/2 h-px bg-amber-300/45 shadow-[0_0_12px_rgba(var(--rgb-accent-amber),0.8)]" />
        </div>
      )}

      {/* 顶部：REC + 布防徽标 / 时间戳 */}
      <div
        className={`absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 ${
          detail ? 'p-4' : 'p-2.5 sm:p-3'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border border-black/30 bg-black/45 px-2 py-1 font-mono leading-none font-semibold text-red-100 backdrop-blur-sm ${
              detail ? 'text-[12px]' : 'text-[10px]'
            }`}
          >
            <span className="cam-blink h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(var(--rgb-danger),0.95)]" />
            REC
          </span>
          {armed && (
            <span
              data-cam-armed-badge
              className={`inline-flex items-center gap-1 rounded-md border border-amber-300/45 bg-amber-400/20 px-2 py-1 font-mono leading-none font-semibold text-amber-200 backdrop-blur-sm ${
                detail ? 'text-[11px]' : 'text-[10px]'
              }`}
            >
              <ShieldAlert size={detail ? 13 : 11} strokeWidth={2.4} />
              警戒布防中
            </span>
          )}
        </div>
        <span
          className={`tnum rounded-md border border-black/30 bg-black/45 px-2 py-1 font-mono leading-none text-emerald-100/90 backdrop-blur-sm ${
            detail ? 'text-[12px]' : 'text-[9.5px] sm:text-[10px]'
          }`}
        >
          {stamp}
        </span>
      </div>

      {/* 底部：机位名称 / 在线状态 */}
      <div
        className={`absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 ${
          detail ? 'p-4' : 'p-2.5 sm:p-3'
        }`}
      >
        <div className="min-w-0">
          <p
            className={`flex items-center gap-1.5 font-semibold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)] ${
              detail ? 'text-base' : 'text-[12px] sm:text-[13px]'
            }`}
          >
            <Cctv
              size={detail ? 16 : 13}
              strokeWidth={2.2}
              style={{ color: `rgb(${camera.rgb})` }}
            />
            <span className="truncate">
              {camera.name} · {camera.area}
            </span>
          </p>
          <p className="mt-0.5 font-mono text-[9px] tracking-wider text-emerald-100/60 uppercase">
            {camera.code} / 1080P / 25 FPS
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-black/30 bg-black/45 px-1.5 py-1 font-mono text-[9px] leading-none text-emerald-200/80 backdrop-blur-sm">
          <span className="live-dot scale-[0.65] text-emerald-300" />
          ONLINE
        </span>
      </div>
    </div>
  );
}

/* ------------------------------ 内联 SVG 场景 ------------------------------ */

function CameraScene({ scene }: { scene: CameraSceneId }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const bgId = `cam-bg-${uid}`;
  const glowId = `cam-glow-${uid}`;

  return (
    <svg
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--cam-bg-a)" />
          <stop offset="55%" stopColor="var(--cam-bg-b)" />
          <stop offset="100%" stopColor="var(--cam-bg-c)" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--cam-line-strong)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--cam-line-strong)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="320" height="180" fill={`url(#${bgId})`} />

      {scene === 'living' && <LivingScene glowId={glowId} />}
      {scene === 'entry' && <EntryScene glowId={glowId} />}
      {scene === 'balcony' && <BalconyScene glowId={glowId} />}
      {scene === 'garage' && <GarageScene glowId={glowId} />}
    </svg>
  );
}

interface SceneProps {
  glowId: string;
}

/** 客厅：沙发、茶几、电视墙、落地灯与窗户 */
function LivingScene({ glowId }: SceneProps) {
  return (
    <g>
      <rect x="0" y="132" width="320" height="48" fill="var(--cam-bg-c)" />
      <line x1="0" y1="132" x2="320" y2="132" stroke="var(--cam-line)" strokeOpacity="0.18" />

      {/* 窗户与窗帘 */}
      <rect
        x="192"
        y="30"
        width="80"
        height="60"
        rx="2"
        fill="var(--cam-bg-a)"
        stroke="var(--cam-line)"
        strokeOpacity="0.25"
      />
      <line x1="232" y1="30" x2="232" y2="90" stroke="var(--cam-line)" strokeOpacity="0.2" />
      <line x1="192" y1="60" x2="272" y2="60" stroke="var(--cam-line)" strokeOpacity="0.2" />
      <path
        d="M186 26 L204 26 L200 96 L182 96 Z"
        fill="var(--cam-bg-b)"
        stroke="var(--cam-line)"
        strokeOpacity="0.15"
      />
      <path
        d="M278 26 L260 26 L264 96 L282 96 Z"
        fill="var(--cam-bg-b)"
        stroke="var(--cam-line)"
        strokeOpacity="0.15"
      />

      {/* 电视墙 */}
      <rect
        x="20"
        y="52"
        width="82"
        height="46"
        rx="3"
        fill="var(--cam-bg-b)"
        stroke="var(--cam-line)"
        strokeOpacity="0.22"
      />
      <rect x="50" y="112" width="22" height="20" fill="var(--cam-bg-b)" />

      {/* 沙发 */}
      <rect
        x="52"
        y="96"
        width="112"
        height="30"
        rx="9"
        fill="var(--cam-bg-c)"
        stroke="var(--cam-line)"
        strokeOpacity="0.2"
      />
      <rect
        x="60"
        y="112"
        width="96"
        height="22"
        rx="7"
        fill="var(--cam-bg-b)"
        stroke="var(--cam-line)"
        strokeOpacity="0.16"
      />
      <line x1="92" y1="112" x2="92" y2="134" stroke="var(--cam-line)" strokeOpacity="0.14" />
      <line x1="124" y1="112" x2="124" y2="134" stroke="var(--cam-line)" strokeOpacity="0.14" />

      {/* 茶几 */}
      <rect
        x="176"
        y="134"
        width="62"
        height="6"
        rx="3"
        fill="var(--cam-bg-b)"
        stroke="var(--cam-line)"
        strokeOpacity="0.18"
      />
      <line x1="184" y1="140" x2="184" y2="150" stroke="var(--cam-line)" strokeOpacity="0.16" />
      <line x1="230" y1="140" x2="230" y2="150" stroke="var(--cam-line)" strokeOpacity="0.16" />

      {/* 落地灯与光晕 */}
      <circle cx="286" cy="72" r="34" fill={`url(#${glowId})`} opacity="0.75" />
      <line x1="286" y1="76" x2="286" y2="136" stroke="var(--warm-muted)" strokeOpacity="0.5" strokeWidth="2" />
      <path d="M276 60 L296 60 L292 76 L280 76 Z" fill="var(--accent-honey)" fillOpacity="0.65" />
      <ellipse cx="286" cy="140" rx="18" ry="4" fill="var(--cam-bg-c)" />

      {/* 地毯 */}
      <ellipse
        cx="150"
        cy="154"
        rx="70"
        ry="11"
        fill="var(--cam-bg-b)"
        stroke="var(--cam-line)"
        strokeOpacity="0.12"
      />
    </g>
  );
}

/** 玄关：入户门、智能锁、壁灯光锥、鞋柜与地垫 */
function EntryScene({ glowId }: SceneProps) {
  return (
    <g>
      <rect x="0" y="138" width="320" height="42" fill="var(--cam-bg-c)" />
      <line x1="0" y1="138" x2="320" y2="138" stroke="var(--cam-line)" strokeOpacity="0.18" />

      {/* 壁灯光锥 */}
      <path d="M154 18 L166 18 L196 128 L124 128 Z" fill={`url(#${glowId})`} opacity="0.4" />
      <rect x="148" y="20" width="24" height="5" rx="2.5" fill="var(--accent-honey)" fillOpacity="0.7" />

      {/* 入户门 */}
      <rect
        x="112"
        y="36"
        width="96"
        height="124"
        rx="2"
        fill="var(--cam-bg-c)"
        stroke="var(--cam-line)"
        strokeOpacity="0.32"
        strokeWidth="1.5"
      />
      <rect
        x="122"
        y="46"
        width="76"
        height="104"
        fill="var(--cam-bg-b)"
        stroke="var(--cam-line)"
        strokeOpacity="0.2"
      />
      <rect
        x="132"
        y="56"
        width="56"
        height="34"
        rx="1"
        fill="none"
        stroke="var(--cam-line)"
        strokeOpacity="0.18"
      />

      {/* 智能门锁 */}
      <rect
        x="188"
        y="92"
        width="9"
        height="26"
        rx="3"
        fill="var(--cam-bg-a)"
        stroke="var(--cam-line)"
        strokeOpacity="0.5"
      />
      <circle cx="192.5" cy="99" r="2" fill="var(--success)" />
      <circle cx="192.5" cy="108" r="1.4" fill="var(--cam-line)" fillOpacity="0.6" />

      {/* 鞋柜与柜上绿植 */}
      <rect
        x="20"
        y="88"
        width="72"
        height="68"
        rx="3"
        fill="var(--cam-bg-c)"
        stroke="var(--cam-line)"
        strokeOpacity="0.22"
      />
      <line x1="20" y1="110" x2="92" y2="110" stroke="var(--cam-line)" strokeOpacity="0.16" />
      <line x1="20" y1="132" x2="92" y2="132" stroke="var(--cam-line)" strokeOpacity="0.16" />
      <line x1="56" y1="92" x2="56" y2="152" stroke="var(--cam-line)" strokeOpacity="0.12" />
      <path d="M46 88 C40 76 42 68 50 64 C54 72 54 80 52 88 Z" fill="var(--cam-line)" fillOpacity="0.25" />
      <path d="M56 88 C62 74 70 72 74 76 C70 82 64 86 58 88 Z" fill="var(--cam-line)" fillOpacity="0.2" />
      <rect x="44" y="84" width="16" height="8" rx="1.5" fill="var(--cam-bg-a)" />

      {/* 地垫 */}
      <rect
        x="112"
        y="152"
        width="96"
        height="12"
        rx="3"
        fill="var(--cam-bg-b)"
        stroke="var(--cam-line)"
        strokeOpacity="0.22"
      />

      {/* 右侧装饰画与挂钩上的衣物 */}
      <rect
        x="240"
        y="56"
        width="48"
        height="38"
        rx="2"
        fill="var(--cam-bg-c)"
        stroke="var(--cam-line)"
        strokeOpacity="0.2"
      />
      <line x1="244" y1="112" x2="288" y2="112" stroke="var(--cam-line)" strokeOpacity="0.28" strokeWidth="2" />
      <path
        d="M250 112 L250 136 L256 130 L262 136 L262 112"
        fill="var(--cam-bg-b)"
        stroke="var(--cam-line)"
        strokeOpacity="0.2"
      />
    </g>
  );
}

/** 阳台：落地窗、夜景城市、栏杆与绿植 */
function BalconyScene({ glowId }: SceneProps) {
  return (
    <g>
      {/* 落地窗 */}
      <rect
        x="18"
        y="18"
        width="284"
        height="116"
        rx="2"
        fill="var(--cam-bg-b)"
        stroke="var(--cam-accent)"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />

      {/* 城市剪影 */}
      <g fill="var(--cam-bg-a)">
        <rect x="26" y="86" width="22" height="44" />
        <rect x="52" y="70" width="26" height="60" />
        <rect x="82" y="94" width="18" height="36" />
        <rect x="104" y="62" width="24" height="68" />
        <rect x="132" y="84" width="30" height="46" />
        <rect x="166" y="72" width="20" height="58" />
        <rect x="190" y="92" width="26" height="38" />
        <rect x="220" y="66" width="24" height="64" />
        <rect x="248" y="88" width="20" height="42" />
        <rect x="272" y="76" width="22" height="54" />
      </g>

      {/* 亮灯的窗户 */}
      <g fill="var(--accent-honey)" fillOpacity="0.55">
        <rect x="58" y="78" width="4" height="4" />
        <rect x="68" y="90" width="4" height="4" />
        <rect x="110" y="72" width="4" height="4" />
        <rect x="118" y="88" width="4" height="4" />
        <rect x="140" y="94" width="4" height="4" />
        <rect x="226" y="76" width="4" height="4" />
        <rect x="234" y="92" width="4" height="4" />
        <rect x="278" y="86" width="4" height="4" />
      </g>

      {/* 窗框分隔 */}
      <line x1="112" y1="18" x2="112" y2="134" stroke="var(--cam-accent)" strokeOpacity="0.28" strokeWidth="2" />
      <line x1="212" y1="18" x2="212" y2="134" stroke="var(--cam-accent)" strokeOpacity="0.28" strokeWidth="2" />

      {/* 阳台栏杆 */}
      <line x1="18" y1="124" x2="302" y2="124" stroke="var(--cam-accent)" strokeOpacity="0.35" strokeWidth="2" />
      <g stroke="var(--cam-accent)" strokeOpacity="0.18">
        <line x1="30" y1="110" x2="30" y2="134" />
        <line x1="70" y1="110" x2="70" y2="134" />
        <line x1="150" y1="110" x2="150" y2="134" />
        <line x1="190" y1="110" x2="190" y2="134" />
        <line x1="250" y1="110" x2="250" y2="134" />
        <line x1="290" y1="110" x2="290" y2="134" />
      </g>

      {/* 地面 */}
      <rect x="0" y="136" width="320" height="44" fill="var(--cam-bg-c)" />
      <line x1="0" y1="136" x2="320" y2="136" stroke="var(--cam-accent)" strokeOpacity="0.2" />

      {/* 绿植 */}
      <rect
        x="34"
        y="132"
        width="24"
        height="26"
        rx="3"
        fill="var(--cam-bg-c)"
        stroke="var(--cam-line)"
        strokeOpacity="0.25"
      />
      <path
        d="M46 132 C34 116 30 102 36 92 C44 100 48 114 48 132 Z"
        fill="var(--cam-line)"
        fillOpacity="0.22"
      />
      <path
        d="M46 132 C56 112 66 104 76 104 C70 116 60 128 50 132 Z"
        fill="var(--cam-line)"
        fillOpacity="0.18"
      />
      <path
        d="M46 132 C48 114 50 100 58 90 C58 104 54 120 50 132 Z"
        fill="var(--cam-line)"
        fillOpacity="0.25"
      />

      {/* 右侧窗帘 */}
      <path
        d="M298 14 L276 14 C284 56 284 100 280 138 L304 138 Z"
        fill="var(--cam-bg-b)"
        stroke="var(--cam-accent)"
        strokeOpacity="0.18"
      />

      {/* 吊灯 */}
      <line x1="160" y1="0" x2="160" y2="26" stroke="var(--warm-muted)" strokeOpacity="0.35" />
      <circle cx="160" cy="34" r="20" fill={`url(#${glowId})`} opacity="0.5" />
      <circle cx="160" cy="30" r="6" fill="var(--accent-honey)" fillOpacity="0.7" />
    </g>
  );
}

/** 车库：卷帘门、车位线、顶灯光锥、立柱与停放的车 */
function GarageScene({ glowId }: SceneProps) {
  return (
    <g>
      {/* 后墙与卷帘门 */}
      <rect x="0" y="0" width="320" height="132" fill="var(--cam-bg-c)" />
      <rect
        x="40"
        y="34"
        width="150"
        height="98"
        fill="var(--cam-bg-c)"
        stroke="var(--cam-accent-2)"
        strokeOpacity="0.22"
      />
      <g stroke="var(--cam-accent-2)" strokeOpacity="0.12">
        <line x1="40" y1="48" x2="190" y2="48" />
        <line x1="40" y1="60" x2="190" y2="60" />
        <line x1="40" y1="72" x2="190" y2="72" />
        <line x1="40" y1="84" x2="190" y2="84" />
        <line x1="40" y1="96" x2="190" y2="96" />
        <line x1="40" y1="108" x2="190" y2="108" />
        <line x1="40" y1="120" x2="190" y2="120" />
      </g>

      {/* 地面与车位线 */}
      <rect x="0" y="132" width="320" height="48" fill="var(--cam-bg-c)" />
      <line x1="0" y1="132" x2="320" y2="132" stroke="var(--cam-accent-2)" strokeOpacity="0.2" />
      <line x1="26" y1="132" x2="2" y2="180" stroke="var(--accent-honey)" strokeOpacity="0.28" strokeWidth="2" />
      <line x1="294" y1="132" x2="318" y2="180" stroke="var(--accent-honey)" strokeOpacity="0.28" strokeWidth="2" />

      {/* 顶灯与光锥 */}
      <path d="M120 0 L200 0 L250 140 L70 140 Z" fill={`url(#${glowId})`} opacity="0.3" />
      <rect x="124" y="0" width="72" height="4" rx="2" fill="var(--cam-line-strong)" fillOpacity="0.65" />

      {/* 立柱与警示条 */}
      <rect
        x="268"
        y="34"
        width="24"
        height="112"
        fill="var(--cam-bg-c)"
        stroke="var(--cam-accent-2)"
        strokeOpacity="0.24"
      />
      <rect x="268" y="66" width="24" height="10" fill="var(--accent-amber)" fillOpacity="0.35" />
      <rect x="268" y="88" width="24" height="10" fill="var(--accent-amber)" fillOpacity="0.25" />

      {/* 车身 */}
      <path
        d="M72 118 L80 98 Q92 82 126 80 L196 80 Q224 82 238 100 L250 112 L250 126 L66 126 Z"
        fill="var(--cam-bg-c)"
        stroke="var(--cam-accent-2)"
        strokeOpacity="0.4"
        strokeWidth="1.4"
      />
      <path
        d="M106 96 L130 84 L162 84 L162 96 Z"
        fill="var(--cam-bg-a)"
        stroke="var(--cam-accent-2)"
        strokeOpacity="0.3"
      />
      <path
        d="M170 96 L170 84 L194 84 L214 96 Z"
        fill="var(--cam-bg-a)"
        stroke="var(--cam-accent-2)"
        strokeOpacity="0.3"
      />

      {/* 车灯 */}
      <rect x="66" y="110" width="7" height="5" rx="1.5" fill="var(--accent-honey)" fillOpacity="0.7" />
      <rect x="243" y="110" width="7" height="5" rx="1.5" fill="var(--danger)" fillOpacity="0.55" />

      {/* 车轮 */}
      <circle
        cx="104"
        cy="128"
        r="14"
        fill="var(--cam-bg-c)"
        stroke="var(--cam-accent-2)"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      <circle cx="104" cy="128" r="6" fill="var(--cam-bg-a)" />
      <circle
        cx="212"
        cy="128"
        r="14"
        fill="var(--cam-bg-c)"
        stroke="var(--cam-accent-2)"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      <circle cx="212" cy="128" r="6" fill="var(--cam-bg-a)" />
    </g>
  );
}
