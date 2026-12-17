import type { ReactNode } from 'react';
import type { CategorySlug } from '../content/types';

// رسوم أصلية لكل تصنيف. لا تجسيد لله أو للأنبياء أو للملائكة أو للغيب: رموز من الطبيعة والضوء فقط.
const N = '#19324D';
const T = '#368F89';
const Y = '#F3C969';
const K = '#EF927E';
const IV = '#FFF9EF';

function Stars({ pts }: { pts: [number, number, number][] }) {
  return (
    <g fill={Y}>
      {pts.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} className="twinkle" style={{ animationDelay: `${i * 0.37}s` }} />
      ))}
    </g>
  );
}

const scenes: Record<string, ReactNode> = {
  allah: (
    <g>
      <rect width="160" height="100" fill="#DDEFEC" />
      <circle cx="120" cy="26" r="11" fill={Y} />
      <circle cx="125" cy="23" r="10" fill="#DDEFEC" />
      <Stars pts={[[22, 18, 1.4], [48, 32, 1.1], [96, 14, 1.3], [140, 52, 1.1]]} />
      <path d="M40 100 V70 Q40 46 70 46 Q100 46 100 70 V100 Z" fill={T} />
      <rect x="68" y="34" width="4" height="12" fill="#2A736E" />
      <circle cx="70" cy="32" r="3" fill={Y} />
      <rect x="108" y="48" width="10" height="52" fill="#2A736E" />
      <path d="M108 48 L113 36 L118 48 Z" fill="#2A736E" />
      <rect x="62" y="72" width="16" height="28" rx="8" fill={Y} opacity="0.85" />
      <path d="M0 90 Q50 84 100 92 T160 88 V100 H0 Z" fill="#2A736E" />
    </g>
  ),
  creation: (
    <g>
      <rect width="160" height="100" fill={N} />
      <Stars pts={[[20, 18, 1.6], [45, 40, 1.2], [140, 20, 1.8], [118, 60, 1.2], [70, 12, 1.4], [150, 80, 1.2], [10, 70, 1.4]]} />
      <circle cx="58" cy="58" r="20" fill={K} />
      <ellipse cx="58" cy="58" rx="34" ry="8" fill="none" stroke={Y} strokeWidth="3" transform="rotate(-18 58 58)" />
      <circle cx="122" cy="34" r="9" fill={T} />
      <circle cx="119" cy="31" r="3" fill="#7FCFC7" />
    </g>
  ),
  prophets: (
    <g>
      <rect width="160" height="100" fill="#FBEFD3" />
      <path d="M0 100 L60 40 L80 60 L100 36 L160 100 Z" fill="#E8D3A2" />
      <path d="M80 100 Q78 80 84 70 Q92 58 88 46" stroke={IV} strokeWidth="6" fill="none" strokeLinecap="round" />
      <g transform="translate(46 54)">
        <path d="M0 10 Q17 2 34 10 V40 Q17 32 0 40 Z" fill={T} />
        <path d="M68 10 Q51 2 34 10 V40 Q51 32 68 40 Z" fill="#2A736E" />
        <path d="M34 10 V40" stroke={Y} strokeWidth="2" />
      </g>
      <circle cx="132" cy="22" r="10" fill={Y} />
    </g>
  ),
  'life-death': (
    <g>
      <rect width="160" height="100" fill="#E7EFE5" />
      <circle cx="128" cy="24" r="12" fill={Y} opacity="0.8" />
      <path d="M0 86 Q80 74 160 86 V100 H0 Z" fill="#B9CFB4" />
      <rect x="74" y="44" width="10" height="44" rx="3" fill="#8B5E3C" />
      <circle cx="79" cy="36" r="24" fill="#6B8F71" />
      <circle cx="66" cy="30" r="10" fill="#86AD8B" />
      <path d="M110 58 q6 -6 10 2 q-6 4 -10 -2z" fill="#C9A15B" className="float" />
      <path d="M40 70 Q46 64 52 70 Q46 74 40 70 Z" fill={K} />
      <path d="M46 70 V84" stroke="#6B8F71" strokeWidth="2" />
    </g>
  ),
  'good-evil': (
    <g>
      <rect width="160" height="100" fill="#FDE9E3" />
      <path d="M96 30 A12 12 0 0 1 120 28 A10 10 0 0 1 140 34 A9 9 0 0 1 132 46 H98 A8 8 0 0 1 96 30 Z" fill="#C9D6E0" />
      <g stroke="#7FB8D8" strokeWidth="2.5" strokeLinecap="round">
        <path d="M104 52 l-3 7" />
        <path d="M116 52 l-3 7" />
        <path d="M128 52 l-3 7" />
      </g>
      <circle cx="34" cy="26" r="12" fill={Y} />
      <path d="M50 66 Q72 34 94 66 Z" fill={K} />
      <path d="M72 66 V86 Q72 90 68 88" stroke={N} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M0 90 Q80 82 160 90 V100 H0 Z" fill="#E9C7BC" />
      <path d="M20 88 Q24 80 28 88" stroke="#6B8F71" strokeWidth="2.5" fill="none" />
    </g>
  ),
  qadar: (
    <g>
      <rect width="160" height="100" fill="#ECE8F6" />
      <path d="M80 100 V66 Q80 52 52 36 M80 66 Q80 52 108 36" stroke="#C9BFE6" strokeWidth="16" fill="none" strokeLinecap="round" />
      <path d="M80 100 V66 Q80 52 52 36 M80 66 Q80 52 108 36" stroke={IV} strokeWidth="3" strokeDasharray="5 6" fill="none" />
      <circle cx="44" cy="30" r="9" fill={T} />
      <circle cx="116" cy="30" r="9" fill={K} />
      <circle cx="132" cy="14" r="2" fill={Y} />
      <circle cx="22" cy="16" r="2" fill={Y} />
    </g>
  ),
  worship: (
    <g>
      <rect width="160" height="100" fill="#DCEBF4" />
      <circle cx="124" cy="22" r="9" fill={Y} />
      <path d="M58 62 Q58 34 80 26 Q102 34 102 62 Z" fill={T} />
      <rect x="54" y="62" width="52" height="30" fill={Y} />
      <rect x="74" y="70" width="12" height="22" rx="6" fill={N} />
      <rect x="40" y="40" width="8" height="52" fill={N} />
      <rect x="112" y="40" width="8" height="52" fill={N} />
      <path d="M40 40 L44 30 L48 40 Z M112 40 L116 30 L120 40 Z" fill={N} />
      <path d="M0 92 H160 V100 H0 Z" fill="#9CC3D8" />
    </g>
  ),
  unseen: (
    <g>
      <rect width="160" height="100" fill="#2C3D66" />
      <Stars pts={[[18, 16, 1.4], [140, 14, 1.6], [130, 70, 1.2], [24, 76, 1.2], [76, 10, 1.2]]} />
      <path d="M58 92 V44 Q58 22 80 22 Q102 22 102 44 V92 Z" fill="#1E2C4D" />
      <path d="M64 92 V46 Q64 28 80 28 Q96 28 96 46 V92 Z" fill={Y} opacity="0.85" className="glow-pulse" />
      <path d="M80 28 V92" stroke="#1E2C4D" strokeWidth="2" />
      <path d="M40 92 H120" stroke={Y} strokeWidth="2" opacity="0.6" />
    </g>
  ),
};

/** رسم عام للتصنيفات الجديدة التي تُضاف من لوحة التحكم: سماء هادئة وكتاب مفتوح */
const generic = (
  <g>
    <rect width="160" height="100" fill="#DDEFEC" />
    <Stars pts={[[24, 20, 1.5], [60, 34, 1.1], [112, 16, 1.4], [138, 44, 1.2]]} />
    <path d="M80 82 Q58 70 30 74 V54 Q58 50 80 62 Q102 50 130 54 V74 Q102 70 80 82 Z" fill={T} />
    <path d="M80 62 V82" stroke="#2A736E" strokeWidth="2" />
    <circle cx="80" cy="40" r="9" fill={Y} className="glow-pulse" />
  </g>
);

export default function CategoryArt({ slug, className = '' }: { slug: CategorySlug; className?: string }) {
  return (
    <svg viewBox="0 0 160 100" className={`category-art ${className}`} aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
      {scenes[slug] ?? generic}
    </svg>
  );
}
