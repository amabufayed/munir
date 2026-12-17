import type { ReactNode } from 'react';
import type { IconName } from '../content/types';

// مجموعة أيقونات أصلية خفيفة (SVG) بألوان هوية مُنير.
const N = '#19324D';
const T = '#368F89';
const Y = '#F3C969';
const K = '#EF927E';
const G = '#6B8F71';
const B = '#7FB8D8';

const paths: Record<IconName, ReactNode> = {
  sun: (
    <g>
      <circle cx="24" cy="24" r="9" fill={Y} />
      <g stroke={Y} strokeWidth="3" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d="M24 6 V10" transform={`rotate(${a} 24 24)`} />
        ))}
      </g>
    </g>
  ),
  moon: <path d="M30 8 A16 16 0 1 0 40 32 A13 13 0 1 1 30 8 Z" fill={Y} />,
  star: <path d="M24 6 L29 18 L42 19 L32 27 L35 40 L24 33 L13 40 L16 27 L6 19 L19 18 Z" fill={Y} />,
  planet: (
    <g>
      <circle cx="24" cy="24" r="11" fill={K} />
      <ellipse cx="24" cy="24" rx="20" ry="6" fill="none" stroke={T} strokeWidth="3" transform="rotate(-20 24 24)" />
    </g>
  ),
  tree: (
    <g>
      <rect x="21" y="28" width="6" height="14" rx="2" fill="#8B5E3C" />
      <circle cx="24" cy="20" r="13" fill={G} />
      <circle cx="18" cy="17" r="4" fill="#86AD8B" />
    </g>
  ),
  seed: <ellipse cx="24" cy="26" rx="8" ry="11" fill="#B07A4F" transform="rotate(20 24 26)" />,
  sprout: (
    <g>
      <path d="M24 42 V22" stroke={G} strokeWidth="3" strokeLinecap="round" />
      <path d="M24 26 Q12 24 10 12 Q22 12 24 26 Z" fill={G} />
      <path d="M24 22 Q34 20 38 10 Q26 8 24 22 Z" fill="#86AD8B" />
      <path d="M12 42 H36" stroke="#B07A4F" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  water: <path d="M24 6 Q36 22 36 30 A12 12 0 0 1 12 30 Q12 22 24 6 Z" fill={B} />,
  cloud: <path d="M14 34 A8 8 0 0 1 14 18 A11 11 0 0 1 35 16 A9 9 0 0 1 36 34 Z" fill="#D9E6EF" stroke={B} strokeWidth="2" />,
  rain: (
    <g>
      <path d="M14 26 A7 7 0 0 1 14 12 A10 10 0 0 1 33 10 A8 8 0 0 1 34 26 Z" fill="#D9E6EF" stroke={B} strokeWidth="2" />
      <g stroke={B} strokeWidth="3" strokeLinecap="round">
        <path d="M16 32 L14 38" />
        <path d="M24 32 L22 40" />
        <path d="M32 32 L30 38" />
      </g>
    </g>
  ),
  leaf: (
    <g>
      <path d="M10 38 Q8 12 38 8 Q40 36 10 38 Z" fill={G} />
      <path d="M12 36 Q22 24 34 12" stroke="#DDEBDF" strokeWidth="2" fill="none" />
    </g>
  ),
  mountain: (
    <g>
      <path d="M4 40 L18 14 L28 30 L33 22 L44 40 Z" fill={T} />
      <path d="M18 14 L22 21 L14 21 Z" fill="#fff" />
    </g>
  ),
  sea: (
    <g fill="none" strokeLinecap="round" strokeWidth="3.5">
      <path d="M4 18 Q10 12 16 18 T28 18 T40 18" stroke={B} />
      <path d="M4 27 Q10 21 16 27 T28 27 T40 27" stroke={T} />
      <path d="M4 36 Q10 30 16 36 T28 36 T40 36" stroke={N} />
    </g>
  ),
  bee: (
    <g>
      <ellipse cx="18" cy="16" rx="7" ry="5" fill="#D9E6EF" />
      <ellipse cx="30" cy="16" rx="7" ry="5" fill="#D9E6EF" />
      <ellipse cx="24" cy="28" rx="13" ry="9" fill={Y} />
      <path d="M20 20 V36 M28 20 V36" stroke={N} strokeWidth="3" />
    </g>
  ),
  heart: <path d="M24 40 C8 28 6 18 12 12 C17 7 22 10 24 14 C26 10 31 7 36 12 C42 18 40 28 24 40 Z" fill={K} />,
  book: (
    <g>
      <path d="M6 12 Q15 8 24 13 V40 Q15 35 6 39 Z" fill={T} />
      <path d="M42 12 Q33 8 24 13 V40 Q33 35 42 39 Z" fill="#2A736E" />
      <path d="M24 13 V40" stroke={Y} strokeWidth="2" />
    </g>
  ),
  house: (
    <g>
      <path d="M6 22 L24 8 L42 22" fill="none" stroke={K} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      <rect x="11" y="21" width="26" height="19" rx="2" fill={Y} />
      <rect x="20" y="28" width="8" height="12" rx="2" fill={N} />
    </g>
  ),
  eye: (
    <g>
      <path d="M4 24 Q24 6 44 24 Q24 42 4 24 Z" fill="#fff" stroke={N} strokeWidth="2.5" />
      <circle cx="24" cy="24" r="7" fill={T} />
      <circle cx="24" cy="24" r="3" fill={N} />
    </g>
  ),
  ear: <path d="M30 40 Q22 42 20 34 Q19 30 15 26 Q10 20 14 12 Q20 4 30 8 Q38 12 36 22 Q35 28 30 30" fill="none" stroke={K} strokeWidth="4" strokeLinecap="round" />,
  hands: (
    <g fill="#EDB98F">
      <path d="M8 34 Q8 18 18 12 Q22 12 22 18 L22 30 Q22 38 14 40 Z" />
      <path d="M40 34 Q40 18 30 12 Q26 12 26 18 L26 30 Q26 38 34 40 Z" />
    </g>
  ),
  lamp: (
    <g>
      <circle cx="24" cy="25" r="15" fill={Y} opacity="0.3" />
      <path d="M18 8 h12 l-2 4 h-8 z" fill={N} />
      <rect x="16" y="12" width="16" height="22" rx="5" fill={Y} />
      <rect x="20" y="16" width="8" height="14" rx="3" fill="#FFF3C9" />
      <path d="M17 34 h14 l-3 5 h-8 z" fill={N} />
    </g>
  ),
  mosque: (
    <g>
      <path d="M12 26 Q12 12 24 8 Q36 12 36 26 Z" fill={T} />
      <rect x="10" y="26" width="28" height="15" fill={Y} />
      <rect x="21" y="31" width="6" height="10" rx="3" fill={N} />
      <rect x="4" y="16" width="5" height="25" fill={N} />
      <rect x="39" y="16" width="5" height="25" fill={N} />
    </g>
  ),
  brick: (
    <g>
      <rect x="5" y="12" width="18" height="10" rx="2" fill={K} />
      <rect x="25" y="12" width="18" height="10" rx="2" fill={K} />
      <rect x="14" y="25" width="20" height="10" rx="2" fill="#D9725C" />
    </g>
  ),
  wind: (
    <g fill="none" stroke={B} strokeWidth="3.5" strokeLinecap="round">
      <path d="M6 18 H30 A5 5 0 1 0 25 13" />
      <path d="M6 26 H38 A5 5 0 1 1 33 31" />
      <path d="M6 34 H22" />
    </g>
  ),
  magnet: (
    <g>
      <path d="M12 8 V26 A12 12 0 0 0 36 26 V8" fill="none" stroke={K} strokeWidth="8" />
      <path d="M8 8 h8 v6 h-8 z M32 8 h8 v6 h-8 z" fill="#9AA8B8" />
    </g>
  ),
  sound: (
    <g fill="none" stroke={T} strokeWidth="3.5" strokeLinecap="round">
      <path d="M8 20 h6 l8 -7 v22 l-8 -7 h-6 z" fill={T} />
      <path d="M28 18 Q32 24 28 30" />
      <path d="M33 13 Q41 24 33 35" />
    </g>
  ),
  shield: <path d="M24 6 L38 11 V23 Q38 35 24 42 Q10 35 10 23 V11 Z" fill={T} stroke={Y} strokeWidth="2.5" />,
  path: (
    <g fill="none" strokeLinecap="round" strokeWidth="4">
      <path d="M24 42 V26" stroke={N} />
      <path d="M24 26 Q24 16 12 8" stroke={T} />
      <path d="M24 26 Q24 16 36 8" stroke={K} />
    </g>
  ),
  gift: (
    <g>
      <rect x="8" y="18" width="32" height="22" rx="3" fill={K} />
      <rect x="6" y="13" width="36" height="8" rx="2" fill="#D9725C" />
      <path d="M24 13 V40" stroke={Y} strokeWidth="4" />
      <path d="M24 13 Q16 4 13 10 Q14 14 24 13 Q32 4 35 10 Q34 14 24 13" fill={Y} />
    </g>
  ),
  clock: (
    <g>
      <circle cx="24" cy="24" r="17" fill="#fff" stroke={N} strokeWidth="3" />
      <path d="M24 14 V24 L31 28" stroke={T} strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  ),
  flower: (
    <g>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="24" cy="14" rx="6" ry="9" fill={K} transform={`rotate(${a} 24 22)`} />
      ))}
      <circle cx="24" cy="22" r="5" fill={Y} />
      <path d="M24 30 V44" stroke={G} strokeWidth="3" />
    </g>
  ),
  bread: (
    <g>
      <path d="M8 22 Q8 12 24 12 Q40 12 40 22 Q40 26 36 26 V38 H12 V26 Q8 26 8 22 Z" fill="#E0A96D" />
      <path d="M16 20 l4 4 M24 18 l4 4 M32 20 l-2 4" stroke="#B07A4F" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  medicine: (
    <g>
      <rect x="10" y="16" width="28" height="22" rx="5" fill="#fff" stroke={T} strokeWidth="3" />
      <path d="M24 21 V33 M18 27 H30" stroke={K} strokeWidth="4" strokeLinecap="round" />
      <rect x="16" y="9" width="16" height="7" rx="2" fill={T} />
    </g>
  ),
  smile: (
    <g>
      <circle cx="24" cy="24" r="18" fill={Y} />
      <circle cx="18" cy="20" r="2.5" fill={N} />
      <circle cx="30" cy="20" r="2.5" fill={N} />
      <path d="M16 28 Q24 36 32 28" stroke={N} strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  ),
  door: (
    <g>
      <path d="M12 42 V16 Q12 6 24 6 Q36 6 36 16 V42 Z" fill={T} />
      <circle cx="31" cy="26" r="2" fill={Y} />
      <path d="M8 42 H40" stroke={N} strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  key: (
    <g>
      <circle cx="15" cy="24" r="8" fill="none" stroke={Y} strokeWidth="4" />
      <path d="M23 24 H42 M36 24 V31 M41 24 V29" stroke={Y} strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  pencil: (
    <g>
      <path d="M10 38 L12 30 L34 8 L40 14 L18 36 Z" fill={Y} />
      <path d="M10 38 L12 30 L18 36 Z" fill="#EDB98F" />
      <path d="M34 8 L40 14" stroke={K} strokeWidth="4" />
    </g>
  ),
  cake: (
    <g>
      <rect x="8" y="22" width="32" height="18" rx="3" fill={K} />
      <path d="M8 28 Q12 32 16 28 T24 28 T32 28 T40 28" stroke="#fff" strokeWidth="3" fill="none" />
      <path d="M24 12 V22" stroke={N} strokeWidth="3" />
      <path d="M24 6 Q28 10 24 13 Q20 10 24 6 Z" fill={Y} />
    </g>
  ),
  chair: (
    <g fill="none" stroke="#8B5E3C" strokeWidth="4" strokeLinecap="round">
      <path d="M14 6 V40 M14 24 H34 V40 M14 6 H30" />
    </g>
  ),
  family: (
    <g>
      <circle cx="14" cy="14" r="5" fill="#EDB98F" />
      <path d="M6 40 V28 Q6 21 14 21 Q22 21 22 28 V40 Z" fill={T} />
      <circle cx="34" cy="14" r="5" fill="#EDB98F" />
      <path d="M26 40 V28 Q26 21 34 21 Q42 21 42 28 V40 Z" fill={K} />
      <circle cx="24" cy="26" r="4" fill="#EDB98F" />
      <path d="M18 42 V36 Q18 31 24 31 Q30 31 30 36 V42 Z" fill={Y} />
    </g>
  ),
};

export default function Icon({ name, size = 40, label }: { name: IconName; size?: number; label?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      className="icon"
    >
      {paths[name]}
    </svg>
  );
}
