import { useId } from 'react';
import { t } from '../lib/i18n';

/**
 * شخصية مُنير: رسم SVG واحد بملامح ثابتة (الرأس والطاقية والقميص الفيروزي ونجمة النور)،
 * وتتغير فقط الذراعان والعينان والفم والأدوات بحسب الوضعية.
 * لا تُرسم الشخصية في أي مكان آخر من الموقع إلا عبر هذا المكوّن.
 */

export type MunirPose =
  | 'idle'
  | 'welcome'
  | 'think'
  | 'discover'
  | 'magnify'
  | 'point'
  | 'explain'
  | 'happy'
  | 'encourage'
  | 'listen'
  | 'reflect';

export type MunirExpression = 'smile' | 'happy' | 'think' | 'wow' | 'calm' | 'listen';

export const munirPoseLabels: Record<MunirPose, string> = {
  idle: t('مُنير واقف مبتسم'),
  welcome: t('مُنير يلوّح مرحّبًا ويحمل فانوسه'),
  think: t('مُنير يفكر ويده على ذقنه'),
  discover: t('مُنير مندهش يكتشف شيئًا جديدًا'),
  magnify: t('مُنير يستكشف بعدسة مكبرة'),
  point: t('مُنير يشير إلى معلومة مهمة'),
  explain: t('مُنير يشرح بعصا الشرح'),
  happy: t('مُنير سعيد ويقفز فرحًا'),
  encourage: t('مُنير يرفع إبهامه مشجعًا'),
  listen: t('مُنير يستمع باهتمام'),
  reflect: t('مُنير يتأمل بهدوء'),
};

const C = {
  skin: '#EDB98F',
  skinShade: '#D99D72',
  hair: '#2F2420',
  shirt: '#368F89',
  shirtDark: '#2A736E',
  pants: '#19324D',
  shoes: '#EF927E',
  gold: '#F3C969',
  ivory: '#FFF9EF',
  mouth: '#B5564A',
  cheek: '#EF927E',
  ink: '#2F2420',
};

type Pt = [number, number];
interface Arm {
  elbow: Pt;
  hand: Pt;
}
const L_SHOULDER: Pt = [73, 141];
const R_SHOULDER: Pt = [127, 141];
const IDLE_L: Arm = { elbow: [61, 168], hand: [64, 192] };
const IDLE_R: Arm = { elbow: [139, 168], hand: [136, 192] };

const POSES: Record<MunirPose, { l: Arm; r: Arm; expr: MunirExpression; tilt?: number }> = {
  idle: { l: IDLE_L, r: IDLE_R, expr: 'smile' },
  welcome: { l: IDLE_L, r: { elbow: [154, 124], hand: [160, 96] }, expr: 'happy' },
  think: { l: { elbow: [64, 174], hand: [94, 172] }, r: { elbow: [150, 152], hand: [113, 124] }, expr: 'think', tilt: -4 },
  discover: { l: { elbow: [50, 148], hand: [38, 124] }, r: { elbow: [150, 148], hand: [162, 124] }, expr: 'wow' },
  magnify: { l: IDLE_L, r: { elbow: [152, 162], hand: [150, 130] }, expr: 'wow' },
  point: { l: IDLE_L, r: { elbow: [152, 140], hand: [175, 128] }, expr: 'smile' },
  explain: { l: { elbow: [58, 165], hand: [50, 148] }, r: { elbow: [150, 154], hand: [160, 140] }, expr: 'smile' },
  happy: { l: { elbow: [54, 120], hand: [46, 94] }, r: { elbow: [146, 120], hand: [154, 94] }, expr: 'happy' },
  encourage: { l: IDLE_L, r: { elbow: [152, 168], hand: [150, 142] }, expr: 'happy' },
  listen: { l: IDLE_L, r: { elbow: [154, 134], hand: [148, 100] }, expr: 'listen', tilt: 6 },
  reflect: { l: { elbow: [68, 182], hand: [95, 167] }, r: { elbow: [132, 182], hand: [105, 167] }, expr: 'calm' },
};

function armPath(s: Pt, a: Arm) {
  return `M${s[0]} ${s[1]} Q${a.elbow[0]} ${a.elbow[1]} ${a.hand[0]} ${a.hand[1]}`;
}

function Eyes({ expr }: { expr: MunirExpression }) {
  const L = 83;
  const R = 117;
  const Y = 90;
  if (expr === 'happy') {
    return (
      <g stroke={C.ink} strokeWidth={3.4} strokeLinecap="round" fill="none">
        <path d={`M${L - 6} ${Y + 2} Q${L} ${Y - 7} ${L + 6} ${Y + 2}`} />
        <path d={`M${R - 6} ${Y + 2} Q${R} ${Y - 7} ${R + 6} ${Y + 2}`} />
      </g>
    );
  }
  if (expr === 'calm') {
    return (
      <g stroke={C.ink} strokeWidth={3} strokeLinecap="round" fill="none">
        <path d={`M${L - 6} ${Y - 1} Q${L} ${Y + 5} ${L + 6} ${Y - 1}`} />
        <path d={`M${R - 6} ${Y - 1} Q${R} ${Y + 5} ${R + 6} ${Y - 1}`} />
      </g>
    );
  }
  const big = expr === 'wow';
  const dx = expr === 'think' ? 2 : 0;
  const dy = expr === 'think' ? -2.5 : 0;
  const rx = big ? 6 : 5;
  const ry = big ? 7.2 : 6.2;
  return (
    <g className="munir-eyes">
      {[L, R].map((x) => (
        <g key={x}>
          <ellipse cx={x + dx} cy={Y + dy} rx={rx} ry={ry} fill={C.ink} />
          <circle cx={x + dx + 1.8} cy={Y + dy - 2.4} r={big ? 2.2 : 1.7} fill="#fff" />
        </g>
      ))}
    </g>
  );
}

function Brows({ expr }: { expr: MunirExpression }) {
  const lift = expr === 'wow' ? -4 : 0;
  const rightRaise = expr === 'think' ? -4 : 0;
  return (
    <g stroke={C.hair} strokeWidth={3} strokeLinecap="round" fill="none">
      <path d={`M76 ${78 + lift} Q83 ${74 + lift} 90 ${77 + lift}`} />
      <path d={`M110 ${77 + lift + rightRaise} Q117 ${74 + lift + rightRaise} 124 ${78 + lift + rightRaise}`} />
    </g>
  );
}

function Mouth({ expr }: { expr: MunirExpression }) {
  switch (expr) {
    case 'happy':
      return (
        <g>
          <path d="M88 105 Q100 121 112 105 Z" fill={C.mouth} />
          <path d="M93 113 Q100 118 107 113 Q100 110 93 113 Z" fill="#E9877A" />
        </g>
      );
    case 'wow':
      return <ellipse cx={100} cy={111} rx={5} ry={6.2} fill={C.mouth} />;
    case 'think':
      return <path d="M93 111 Q101 107 108 109" stroke={C.ink} strokeWidth={3} strokeLinecap="round" fill="none" />;
    case 'calm':
      return <path d="M93 107 Q100 112 107 107" stroke={C.ink} strokeWidth={3} strokeLinecap="round" fill="none" />;
    case 'listen':
      return <path d="M92 107 Q100 113 108 107" stroke={C.ink} strokeWidth={3} strokeLinecap="round" fill="none" />;
    default:
      return <path d="M89 106 Q100 116 111 106" stroke={C.ink} strokeWidth={3.2} strokeLinecap="round" fill="none" />;
  }
}

function Star8({ cx, cy, r, fill }: { cx: number; cy: number; r: number; fill: string }) {
  const s = r * 0.72;
  return (
    <g fill={fill}>
      <rect x={cx - s} y={cy - s} width={s * 2} height={s * 2} rx={1.2} />
      <rect x={cx - s} y={cy - s} width={s * 2} height={s * 2} rx={1.2} transform={`rotate(45 ${cx} ${cy})`} />
    </g>
  );
}

function Sparkle({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <path
      className="munir-sparkle"
      style={{ animationDelay: `${delay}s` }}
      d={`M${x} ${y - 8 * s} Q${x + 1.5 * s} ${y - 1.5 * s} ${x + 8 * s} ${y} Q${x + 1.5 * s} ${y + 1.5 * s} ${x} ${y + 8 * s} Q${x - 1.5 * s} ${y + 1.5 * s} ${x - 8 * s} ${y} Q${x - 1.5 * s} ${y - 1.5 * s} ${x} ${y - 8 * s} Z`}
      fill={C.gold}
    />
  );
}

export interface MunirProps {
  pose?: MunirPose;
  expression?: MunirExpression;
  size?: number | string;
  /** يقلب الشخصية أفقيًا لتنظر/تشير إلى الجهة الأخرى */
  flip?: boolean;
  /** إظهار الحركة الخفيفة (التمايل والرمش) */
  animated?: boolean;
  /** يحرّك الفم أثناء تشغيل صوت مُنير */
  speaking?: boolean;
  className?: string;
  /** إن لم يُمرّر فالرسم زخرفي ومخفي عن قارئات الشاشة */
  title?: string;
}

export default function Munir({
  pose = 'idle',
  expression,
  size = 200,
  flip = false,
  animated = true,
  speaking = false,
  className = '',
  title,
}: MunirProps) {
  const uid = useId().replace(/:/g, '');
  const p = POSES[pose];
  const expr = expression ?? p.expr;
  const glowId = `glow-${uid}`;
  const shirtId = `shirt-${uid}`;

  return (
    <svg
      viewBox="0 0 200 260"
      width={size}
      height={typeof size === 'number' ? (size * 260) / 200 : undefined}
      className={`munir ${animated ? 'munir--animated' : ''} ${speaking ? 'munir--speaking' : ''} munir--${pose} ${className}`}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      {title && <title>{title}</title>}
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor={C.gold} stopOpacity="0.85" />
          <stop offset="100%" stopColor={C.gold} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={shirtId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.shirt} />
          <stop offset="100%" stopColor={C.shirtDark} />
        </linearGradient>
      </defs>

      <g transform={flip ? 'translate(200 0) scale(-1 1)' : undefined}>
        {/* ظل الأرض */}
        <ellipse cx={100} cy={248} rx={48} ry={6} fill="#19324D" opacity={0.12} />

        <g className="munir-body">
          {/* الساقان والحذاء */}
          <rect x={77} y={190} width={20} height={48} rx={7} fill={C.pants} />
          <rect x={103} y={190} width={20} height={48} rx={7} fill={C.pants} />
          <ellipse cx={85} cy={241} rx={15} ry={7} fill={C.shoes} />
          <ellipse cx={115} cy={241} rx={15} ry={7} fill={C.shoes} />
          <path d="M72 241 h26" stroke="#fff" strokeWidth={2} opacity={0.6} strokeLinecap="round" />
          <path d="M102 241 h26" stroke="#fff" strokeWidth={2} opacity={0.6} strokeLinecap="round" />

          {/* الجذع: قميص فيروزي طويل محتشم */}
          <path d="M68 136 Q100 124 132 136 L139 198 Q100 207 61 198 Z" fill={`url(#${shirtId})`} />
          <path d="M100 140 V200" stroke={C.shirtDark} strokeWidth={1.5} opacity={0.5} />
          {/* الياقة */}
          <path d="M88 131 Q100 143 112 131" stroke={C.ivory} strokeWidth={5} fill="none" strokeLinecap="round" />
          {/* نجمة النور: شعار مُنير الثابت */}
          <circle cx={100} cy={164} r={12} fill={C.ivory} opacity={0.25} />
          <Star8 cx={100} cy={164} r={9} fill={C.gold} />
          <circle cx={100} cy={164} r={3} fill={C.ivory} />

          {/* الرقبة */}
          <rect x={92} y={116} width={16} height={18} rx={6} fill={C.skinShade} />

          {/* الذراعان */}
          <g className="munir-arm-l">
            <path d={armPath(L_SHOULDER, p.l)} stroke={C.shirt} strokeWidth={15} strokeLinecap="round" fill="none" />
            <circle cx={p.l.hand[0]} cy={p.l.hand[1]} r={8.5} fill={C.skin} />
          </g>
          <g className="munir-arm-r">
            <path d={armPath(R_SHOULDER, p.r)} stroke={C.shirt} strokeWidth={15} strokeLinecap="round" fill="none" />
            <circle cx={p.r.hand[0]} cy={p.r.hand[1]} r={8.5} fill={C.skin} />
            {pose === 'encourage' && <rect x={146} y={126} width={8} height={15} rx={4} fill={C.skin} />}
            {pose === 'point' && <path d="M180 126 L192 122" stroke={C.skin} strokeWidth={6} strokeLinecap="round" />}
          </g>

          {/* الأدوات */}
          {pose === 'welcome' && (
            <g className="munir-lantern">
              <circle cx={64} cy={214} r={30} fill={`url(#${glowId})`} className="munir-glow" />
              <path d="M64 192 V200" stroke={C.pants} strokeWidth={2.5} />
              <path d="M57 200 h14 l-2 -4 h-10 z" fill={C.pants} />
              <rect x={54} y={200} width={20} height={25} rx={6} fill={C.gold} />
              <rect x={58} y={204} width={12} height={17} rx={4} fill="#FFF3C9" />
              <path d="M56 225 h16 l-3 4 h-10 z" fill={C.pants} />
            </g>
          )}
          {pose === 'magnify' && (
            <g>
              <path d="M150 130 L161 113" stroke={C.pants} strokeWidth={6} strokeLinecap="round" />
              <circle cx={170} cy={100} r={15} fill="#CFEDEA" fillOpacity={0.6} stroke={C.pants} strokeWidth={5} />
              <path d="M163 94 Q166 90 171 89" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" fill="none" />
            </g>
          )}
          {pose === 'explain' && (
            <g>
              <path d="M160 140 L194 98" stroke="#8B5E3C" strokeWidth={4} strokeLinecap="round" />
              <circle cx={194} cy={98} r={5} fill={C.gold} />
            </g>
          )}

          {/* الرأس */}
          <g transform={p.tilt ? `rotate(${p.tilt} 100 110)` : undefined}>
            <circle cx={54} cy={90} r={9} fill={C.skinShade} />
            <circle cx={146} cy={90} r={9} fill={C.skinShade} />
            <circle cx={100} cy={82} r={46} fill={C.skin} />
            {/* شعر جانبي وغرة */}
            <path d="M55 78 Q56 64 66 58 L66 84 Q60 82 55 78 Z" fill={C.hair} />
            <path d="M145 78 Q144 64 134 58 L134 84 Q140 82 145 78 Z" fill={C.hair} />
            <path d="M62 70 Q74 82 86 68 Q96 80 108 67 Q120 80 138 70 Q124 60 100 60 Q76 60 62 70 Z" fill={C.hair} />
            {/* الطاقية (الكوفية الصغيرة) */}
            <path d="M54 70 C54 18 146 18 146 70 Q100 56 54 70 Z" fill="#FFFFFF" stroke="#E2D3B8" strokeWidth={2} />
            <path d="M70 46 Q100 30 130 46" stroke="#EFE4CF" strokeWidth={2} fill="none" strokeLinecap="round" />
            <path d="M55 68 Q100 54 145 68" stroke={C.shirt} strokeWidth={5} fill="none" strokeLinecap="round" />
            <g fill={C.gold}>
              <circle cx={80} cy={60} r={2} />
              <circle cx={100} cy={57} r={2} />
              <circle cx={120} cy={60} r={2} />
            </g>
            {/* الوجه */}
            <circle cx={71} cy={103} r={7} fill={C.cheek} opacity={0.4} />
            <circle cx={129} cy={103} r={7} fill={C.cheek} opacity={0.4} />
            <Brows expr={expr} />
            <Eyes expr={expr} />
            <path d="M99 96 Q101 100 98 101" stroke={C.skinShade} strokeWidth={2.2} fill="none" strokeLinecap="round" />
            <g className="munir-mouth"><Mouth expr={expr} /></g>
          </g>
        </g>

        {(pose === 'happy' || pose === 'discover') && (
          <g>
            <Sparkle x={30} y={60} />
            <Sparkle x={172} y={52} s={1.2} delay={0.4} />
            <Sparkle x={160} y={20} s={0.7} delay={0.8} />
            <Sparkle x={42} y={24} s={0.8} delay={1.2} />
          </g>
        )}
        {pose === 'think' && (
          <g fill={C.gold}>
            <circle cx={156} cy={52} r={4} className="munir-sparkle" />
            <circle cx={168} cy={38} r={6} className="munir-sparkle" style={{ animationDelay: '0.3s' }} />
            <circle cx={182} cy={20} r={9} className="munir-sparkle" style={{ animationDelay: '0.6s' }} />
          </g>
        )}
        {pose === 'reflect' && (
          <g>
            <Sparkle x={40} y={40} s={0.7} />
            <Sparkle x={162} y={34} s={0.7} delay={1} />
          </g>
        )}
      </g>
    </svg>
  );
}
