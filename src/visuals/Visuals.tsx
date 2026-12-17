import { useState, type ReactNode } from 'react';
import type { VisualExperience } from '../content/types';
import Icon from '../components/Icon';
import { MunirSays } from '../components/ui';
import { phrases, pick } from '../content/phrases';
import { t } from '../lib/i18n';

/**
 * التجارب البصرية التفاعلية القابلة لإعادة الاستخدام.
 * كل سؤال يختار تجربة بمفتاح (kind) ومعها بياناتها من ملف المحتوى.
 */

function Frame({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) {
  return (
    <figure className="visual">
      <figcaption className="visual__title">{title}</figcaption>
      {hint && <p className="visual__hint">{hint}</p>}
      {children}
    </figure>
  );
}

function Ending({ show, children, pose = 'happy' as const }: { show: boolean; children: ReactNode; pose?: 'happy' | 'point' | 'reflect' | 'discover' }) {
  if (!show) return null;
  return (
    <MunirSays pose={pose} size={96} live className="visual__ending">
      {children}
    </MunirSays>
  );
}

// ===== 1. سلسلة الأسباب (قطع الدومينو) =====
function Chain({ v }: { v: Extract<VisualExperience, { kind: 'chain' }> }) {
  const [fallen, setFallen] = useState(0);
  const n = v.steps.length;
  return (
    <Frame title={v.title} hint={t('اضغط على الزر لتدفع القطع واحدة بعد أخرى. كل قطعة تسقط لأن شيئًا قبلها دفعها.')}>
      <div className="chain" role="list">
        {v.steps.map((s, i) => (
          <div key={i} role="listitem" className={`chain__item ${i < fallen ? 'is-fallen' : ''}`}>
            <span className="chain__domino" aria-hidden="true" />
            <Icon name={s.icon} size={34} />
            <span className="chain__label">{s.label}</span>
          </div>
        ))}
      </div>
      <div className="visual__controls">
        <button type="button" className="btn btn--primary" onClick={() => setFallen((f) => Math.min(n, f + 1))} disabled={fallen >= n}>
          {fallen === 0 ? t('ادفع القطعة الأولى') : t('التالي')}
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => setFallen(0)} disabled={fallen === 0}>
          {t('أعد التجربة')}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {t('سقطت {a} من {b}', { a: fallen, b: n })}
      </p>
      <Ending show={fallen >= n} pose="point">
        {v.ending}
      </Ending>
    </Frame>
  );
}

// ===== 2. بطاقات الكشف =====
function RevealCards({ v }: { v: Extract<VisualExperience, { kind: 'revealCards' }> }) {
  const [open, setOpen] = useState<number[]>([]);
  const all = open.length === v.cards.length;
  return (
    <Frame title={v.title} hint={v.hint}>
      <div className="reveal-grid">
        {v.cards.map((c, i) => {
          const on = open.includes(i);
          return (
            <button
              key={i}
              type="button"
              className={`reveal-card ${on ? 'is-open' : ''}`}
              aria-expanded={on}
              onClick={() => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]))}
            >
              <span className="reveal-card__front">
                <Icon name={c.icon} size={48} />
                <span>{c.front}</span>
              </span>
              <span className="reveal-card__back">{on ? c.back : ''}</span>
            </button>
          );
        })}
      </div>
      <Ending show={all} pose="discover">
        {pick([t('اكتشفت كل البطاقات!'), t('رائع! فتحت كل الأبواب.')], v.cards.length)}
      </Ending>
    </Frame>
  );
}

// ===== 3. مختبر الأشياء التي لا نراها =====
function InvisibleScene({ id, on }: { id: string; on: boolean }) {
  return (
    <svg viewBox="0 0 240 150" className={`inv-scene inv-${id} ${on ? 'is-on' : ''}`} aria-hidden="true">
      <rect width="240" height="150" rx="16" fill="#EAF4F3" />
      <path d="M0 128 H240 V150 H0 Z" fill="#B9CFB4" />
      {id === 'wind' && (
        <g>
          <g className="inv-tree">
            <rect x="112" y="80" width="10" height="50" rx="3" fill="#8B5E3C" />
            <circle cx="117" cy="68" r="28" fill="#6B8F71" />
          </g>
          {on && (
            <g stroke="#7FB8D8" strokeWidth="3" strokeLinecap="round" fill="none" className="inv-gust">
              <path d="M10 50 H70" />
              <path d="M20 70 H80" />
              <path d="M5 90 H60" />
            </g>
          )}
          {on && <path className="inv-leaf" d="M150 70 q8 -8 14 2 q-8 6 -14 -2z" fill="#6B8F71" />}
        </g>
      )}
      {id === 'sound' && (
        <g>
          <path d="M40 60 h16 l20 -18 v66 l-20 -18 h-16 z" fill="#368F89" />
          {on && (
            <g fill="none" stroke="#368F89" strokeWidth="4" strokeLinecap="round" className="inv-waves">
              <path d="M92 58 Q102 75 92 92" />
              <path d="M110 46 Q126 75 110 104" />
              <path d="M128 34 Q150 75 128 116" />
            </g>
          )}
          <circle cx="200" cy="75" r="14" fill="#EDB98F" />
          <path d="M196 70 q8 -4 8 6" stroke="#D99D72" strokeWidth="3" fill="none" />
        </g>
      )}
      {id === 'magnet' && (
        <g>
          <path d="M40 50 V80 A20 20 0 0 0 80 80 V50" fill="none" stroke="#EF927E" strokeWidth="14" />
          <rect x="33" y="44" width="14" height="10" fill="#9AA8B8" />
          <rect x="73" y="44" width="14" height="10" fill="#9AA8B8" />
          <g className="inv-clip" style={{ transform: on ? 'translateX(-90px)' : 'none' }}>
            <rect x="180" y="86" width="26" height="10" rx="5" fill="none" stroke="#19324D" strokeWidth="3" />
          </g>
        </g>
      )}
      {id === 'air' && (
        <g>
          <path d="M120 128 V100" stroke="#19324D" strokeWidth="2" />
          <ellipse className="inv-balloon" cx="120" cy="70" rx={on ? 30 : 10} ry={on ? 36 : 12} fill="#EF927E" />
        </g>
      )}
      {id === 'gravity' && (
        <g>
          <rect x="60" y="20" width="10" height="110" fill="#8B5E3C" />
          <path d="M65 24 H150" stroke="#6B8F71" strokeWidth="10" strokeLinecap="round" />
          <circle className="inv-apple" cx="140" cy={on ? 118 : 38} r="10" fill="#D9534F" />
        </g>
      )}
    </svg>
  );
}

function InvisibleLab({ v }: { v: Extract<VisualExperience, { kind: 'invisibleLab' }> }) {
  const [active, setActive] = useState(0);
  const [on, setOn] = useState<Record<number, boolean>>({});
  const tried = Object.keys(on).length;
  const item = v.items[active];
  return (
    <Frame title={v.title} hint={t('اختر تجربة، ثم شغّلها. هل ترى الشيء نفسه؟ أم ترى أثره فقط؟')}>
      <div className="tabs" role="tablist">
        {v.items.map((it, i) => (
          <button key={it.id} role="tab" type="button" aria-selected={i === active} className={`tab ${i === active ? 'is-on' : ''}`} onClick={() => setActive(i)}>
            {it.label}
          </button>
        ))}
      </div>
      <div className="inv-stage" role="tabpanel">
        <InvisibleScene id={item.id} on={!!on[active]} />
        <button type="button" className="btn btn--primary" onClick={() => setOn((o) => ({ ...o, [active]: !o[active] }))}>
          {on[active] ? t('أوقف التجربة') : t('شغّل التجربة')}
        </button>
        {on[active] && <p className="inv-fact">{item.fact}</p>}
      </div>
      <Ending show={tried >= Math.min(2, v.items.length)} pose="point">
        {v.ending}
      </Ending>
    </Frame>
  );
}

// ===== 4. المجموعة الشمسية =====
const PLANETS = [
  { name: t('عطارد'), r: 4, orbit: 38, color: '#B8A99A', fact: t('عطارد أقرب الكواكب إلى الشمس، وأصغر كواكب المجموعة الشمسية.') },
  { name: t('الزهرة'), r: 6, orbit: 52, color: '#E8C27A', fact: t('الزهرة أشد الكواكب حرارة؛ لأن غلافها الجوي السميك يحبس الحرارة.') },
  { name: t('الأرض'), r: 6.5, orbit: 68, color: '#4E9BD1', fact: t('الأرض بيتنا، وهي الكوكب الوحيد المعروف حتى الآن أن فيه حياة.') },
  { name: t('المريخ'), r: 5, orbit: 84, color: '#D7714E', fact: t('يبدو المريخ أحمر لأن تربته غنية بأكسيد الحديد (الصدأ).') },
  { name: t('المشتري'), r: 12, orbit: 106, color: '#D9B48F', fact: t('المشتري أكبر كواكب المجموعة الشمسية، ويمكن أن تتسع داخله كواكب كثيرة بحجم الأرض.') },
  { name: t('زحل'), r: 10, orbit: 128, color: '#E6CF8B', fact: t('لزحل حلقات جميلة تتكون من قطع كثيرة من الجليد والصخور.') },
  { name: t('أورانوس'), r: 8, orbit: 146, color: '#9AD6D6', fact: t('أورانوس يدور وهو مائل جدًّا، كأنه يتدحرج على جانبه.') },
  { name: t('نبتون'), r: 8, orbit: 162, color: '#5A7FD6', fact: t('نبتون أبعد الكواكب الثمانية عن الشمس، وفيه رياح شديدة السرعة.') },
];
function SolarSystem({ v }: { v: Extract<VisualExperience, { kind: 'solarSystem' }> }) {
  const [sel, setSel] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const choose = (i: number) => {
    setSel(i);
    setSeen((s) => (s.includes(i) ? s : [...s, i]));
  };
  const info =
    sel === -1
      ? t('الشمس نجم، وضوؤها يصل إلى الأرض في نحو ثماني دقائق. والنجوم التي نراها ليلًا شموس بعيدة جدًّا.')
      : sel !== null
        ? PLANETS[sel].fact
        : t('اضغط على الشمس أو على أي كوكب لتتعرف إليه.');
  return (
    <Frame title={v.title} hint={t('المسافات والأحجام في الرسم ليست بمقياسها الحقيقي؛ فالكون أوسع بكثير مما يتسع له أي رسم.')}>
      <div className="solar">
        <svg viewBox="-180 -180 360 360" className="solar__svg" role="group" aria-label={t('المجموعة الشمسية')}>
          <rect x="-180" y="-180" width="360" height="360" fill="#19324D" rx="24" />
          {[[-150, -140], [120, -150], [150, 120], [-140, 150], [40, -170], [-170, 20]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.5} fill="#F3C969" className="twinkle" style={{ animationDelay: `${i * 0.4}s` }} />
          ))}
          {PLANETS.map((p) => (
            <circle key={p.name} r={p.orbit} fill="none" stroke="#ffffff" strokeOpacity="0.15" />
          ))}
          <g role="button" tabIndex={0} aria-label={t('الشمس')} onClick={() => choose(-1)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && choose(-1)} className="solar__body">
            <circle r={22} fill="#F3C969" />
            <circle r={30} fill="#F3C969" opacity="0.25" />
          </g>
          {PLANETS.map((p, i) => {
            const ang = (i * 47 + 20) * (Math.PI / 180);
            return (
              <g
                key={p.name}
                className={`solar__orbit solar__orbit--${i}`}
                style={{ animationDuration: `${30 + i * 14}s` }}
              >
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={p.name}
                  aria-pressed={sel === i}
                  className="solar__body"
                  transform={`translate(${Math.cos(ang) * p.orbit} ${Math.sin(ang) * p.orbit})`}
                  onClick={() => choose(i)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && choose(i)}
                >
                  <circle r={p.r + 6} fill="transparent" />
                  <circle r={p.r} fill={p.color} stroke={sel === i ? '#fff' : 'none'} strokeWidth="2" />
                  {i === 5 && <ellipse rx={p.r + 6} ry={3} fill="none" stroke="#F3C969" strokeWidth="1.5" />}
                </g>
              </g>
            );
          })}
        </svg>
        <div className="solar__info" aria-live="polite">
          <strong>{sel === -1 ? t('الشمس') : sel !== null ? PLANETS[sel].name : t('استكشف!')}</strong>
          <p>{info}</p>
          <p className="muted">{t('اكتشفت {a} من {b}', { a: seen.length, b: 9 })}</p>
        </div>
      </div>
      <Ending show={seen.length >= 4} pose="discover">
        {v.ending}
      </Ending>
    </Frame>
  );
}

// ===== 5. خط زمن الكون =====
function CosmicTimeline({ v }: { v: Extract<VisualExperience, { kind: 'cosmicTimeline' }> }) {
  const [i, setI] = useState(0);
  const n = v.stages.length;
  const p = n > 1 ? i / (n - 1) : 1;
  return (
    <Frame title={v.title} hint={t('حرّك المؤشر لتسافر عبر مراحل قصة الكون كما يصفها العلماء.')}>
      <svg viewBox="0 0 320 160" className="timeline-scene" aria-hidden="true">
        <rect width="320" height="160" rx="18" fill={p < 0.2 ? '#0E1B2C' : '#19324D'} />
        <circle cx="160" cy="80" r={6 + p * 10} fill="#F3C969" opacity={i === 0 ? 1 : 0.15} />
        {p > 0.15 &&
          Array.from({ length: Math.round(8 + p * 26) }).map((_, k) => (
            <circle key={k} cx={(k * 97) % 310 + 5} cy={(k * 53) % 150 + 5} r={k % 3 === 0 ? 1.8 : 1} fill="#FFF9EF" opacity={0.8} />
          ))}
        {p > 0.35 && <ellipse cx="80" cy="50" rx="34" ry="10" fill="#7A6BB0" opacity="0.6" transform="rotate(-20 80 50)" />}
        {p > 0.6 && <circle cx="240" cy="60" r="16" fill="#F3C969" />}
        {p > 0.8 && <circle cx="270" cy="110" r="9" fill="#4E9BD1" />}
        {p > 0.95 && <circle cx="267" cy="106" r="3" fill="#6B8F71" />}
      </svg>
      <label className="range">
        <span className="sr-only">{t('مراحل قصة الكون')}</span>
        <input type="range" min={0} max={n - 1} value={i} onChange={(e) => setI(Number(e.target.value))} aria-valuetext={v.stages[i].label} />
      </label>
      <div className="timeline-steps" aria-live="polite">
        <strong>
          {i + 1}. {v.stages[i].label}
        </strong>
        <p>{v.stages[i].text}</p>
      </div>
      <p className="note">{v.note}</p>
    </Frame>
  );
}

// ===== 6. النمو (بذرة أو مطر) =====
function Growth({ v }: { v: Extract<VisualExperience, { kind: 'growth' }> }) {
  const [s, setS] = useState(0);
  const n = v.stages.length;
  const p = n > 1 ? s / (n - 1) : 1;
  return (
    <Frame title={v.title} hint={t('اضغط «التالي» وراقب ما يحدث خطوة بخطوة.')}>
      <svg viewBox="0 0 300 180" className="growth-scene" aria-hidden="true">
        <rect width="300" height="180" rx="18" fill={v.mode === 'rain' && p < 0.3 ? '#F4E7CF' : '#DCEBF4'} />
        {v.mode === 'rain' && p >= 0.25 && (
          <g>
            <path d="M70 50 A16 16 0 0 1 100 40 A14 14 0 0 1 130 46 A12 12 0 0 1 124 66 H76 A10 10 0 0 1 70 50 Z" fill="#C9D6E0" />
            <path d="M170 44 A14 14 0 0 1 196 36 A12 12 0 0 1 222 42 A10 10 0 0 1 216 60 H176 A9 9 0 0 1 170 44 Z" fill="#C9D6E0" />
          </g>
        )}
        {v.mode === 'rain' && p >= 0.5 && (
          <g stroke="#7FB8D8" strokeWidth="3" strokeLinecap="round" className="rain-drops">
            {[80, 95, 110, 180, 195, 210].map((x) => (
              <path key={x} d={`M${x} 74 l-3 10`} />
            ))}
          </g>
        )}
        {v.mode === 'seed' && <circle cx="250" cy="36" r="16" fill="#F3C969" />}
        <path d="M0 120 H300 V180 H0 Z" fill={v.mode === 'rain' && p < 0.6 ? '#C9A97A' : '#A98B5F'} />
        {v.mode === 'rain' && p < 0.6 && <path d="M40 140 l20 8 l-10 10 M200 136 l14 12 l18 -4" stroke="#8B6B44" strokeWidth="2" fill="none" />}
        {/* البذرة والجذور */}
        <ellipse cx="150" cy="140" rx="8" ry="5" fill="#7A5232" />
        {p > 0.2 && (
          <g stroke="#E9DCC0" strokeWidth="2" fill="none" strokeLinecap="round">
            <path d="M150 145 Q146 158 140 166" />
            <path d="M150 145 Q156 160 164 168" />
            <path d="M150 145 V170" />
          </g>
        )}
        {p > 0.4 && <path d={`M150 136 V${120 - p * 60}`} stroke="#6B8F71" strokeWidth="5" strokeLinecap="round" />}
        {p > 0.4 && <path d="M150 112 Q132 106 128 92 Q146 92 150 112 Z" fill="#6B8F71" />}
        {p > 0.6 && <path d="M150 98 Q168 92 172 78 Q154 78 150 98 Z" fill="#86AD8B" />}
        {p > 0.85 && (
          <g>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="150" cy={54 - (p - 0.85) * 20} rx="5" ry="9" fill="#EF927E" transform={`rotate(${a} 150 ${62 - (p - 0.85) * 20})`} />
            ))}
            <circle cx="150" cy={62 - (p - 0.85) * 20} r="5" fill="#F3C969" />
          </g>
        )}
        {v.mode === 'rain' && p > 0.85 && (
          <g fill="#6B8F71">
            <path d="M40 120 q6 -14 12 0z" />
            <path d="M80 120 q6 -18 12 0z" />
            <path d="M220 120 q6 -16 12 0z" />
            <path d="M260 120 q6 -12 12 0z" />
          </g>
        )}
      </svg>
      <p className="growth-caption" aria-live="polite">
        <strong>
          {s + 1}/{n}:
        </strong>{' '}
        {v.stages[s]}
      </p>
      <div className="visual__controls">
        <button type="button" className="btn btn--ghost" onClick={() => setS((x) => Math.max(0, x - 1))} disabled={s === 0}>
          {t('السابق')}
        </button>
        <button type="button" className="btn btn--primary" onClick={() => setS((x) => Math.min(n - 1, x + 1))} disabled={s === n - 1}>
          {t('التالي')}
        </button>
      </div>
      <Ending show={s === n - 1} pose="discover">
        {v.ending}
      </Ending>
    </Frame>
  );
}

// ===== 7. يوم الصلوات الخمس =====
const PRAYERS = [
  { name: t('الفجر'), when: t('قبل شروق الشمس، حين يبدأ ضوء الصباح يظهر في الأفق والشمس لم تطلع بعد.'), x: 30, y: 152, sky: '#3B4F7A' },
  { name: t('الظهر'), when: t('بعد أن تتجاوز الشمس منتصف السماء.'), x: 160, y: 30, sky: '#8CC7E8' },
  { name: t('العصر'), when: t('بعد الظهر، حين يطول ظل الأشياء.'), x: 230, y: 60, sky: '#A9D3EA' },
  { name: t('المغرب'), when: t('بعد غروب الشمس مباشرة، حين يختفي قرصها.'), x: 290, y: 150, sky: '#E9A07E' },
  { name: t('العشاء'), when: t('حين يذهب ضوء الغروب ويحل الليل.'), x: 290, y: 150, sky: '#19324D' },
];
function DayCycle({ v }: { v: Extract<VisualExperience, { kind: 'dayCycle' }> }) {
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState<number[]>([0]);
  const p = PRAYERS[i];
  const night = i === 4 || i === 0;
  return (
    <Frame title={v.title} hint={t('اضغط على كل صلاة لترى موعدها في يومك.')}>
      <svg viewBox="0 0 320 170" className="day-scene" aria-hidden="true">
        <rect width="320" height="170" rx="18" fill={p.sky} style={{ transition: 'fill .6s' }} />
        {night && [[40, 30], [90, 20], [250, 40], [200, 15], [140, 50]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="1.6" fill="#FFF9EF" />)}
        <path d="M20 140 Q160 -40 300 140" fill="none" stroke="#fff" strokeOpacity="0.35" strokeDasharray="4 6" />
        {i === 4 ? (
          <path d="M268 40 A16 16 0 1 0 284 64 A12 12 0 1 1 268 40 Z" fill="#F3C969" />
        ) : (
          <circle cx={p.x} cy={p.y} r="16" fill="#F3C969" style={{ transition: 'all .6s' }} />
        )}
        <path d="M0 140 Q80 126 160 138 T320 134 V170 H0 Z" fill="#2A736E" />
        <g transform="translate(130 98)">
          <path d="M8 30 Q8 14 22 8 Q36 14 36 30 Z" fill="#FFF9EF" />
          <rect x="4" y="30" width="36" height="14" fill="#FFF9EF" />
          <rect x="-6" y="14" width="5" height="30" fill="#FFF9EF" />
        </g>
      </svg>
      <div className="tabs tabs--wrap" role="tablist">
        {PRAYERS.map((x, k) => (
          <button
            key={x.name}
            type="button"
            role="tab"
            aria-selected={k === i}
            className={`tab ${k === i ? 'is-on' : ''}`}
            onClick={() => {
              setI(k);
              setSeen((s) => (s.includes(k) ? s : [...s, k]));
            }}
          >
            {x.name}
          </button>
        ))}
      </div>
      <p className="day-info" aria-live="polite">
        <strong>{t('صلاة {name}:', { name: p.name })}</strong> {p.when}
      </p>
      <Ending show={seen.length === 5} pose="happy">
        {v.ending}
      </Ending>
    </Frame>
  );
}

// ===== 8. مختبر التصنيف =====
function SortLab({ v }: { v: Extract<VisualExperience, { kind: 'sortLab' }> }) {
  const [placed, setPlaced] = useState<Record<number, 0 | 1>>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const remaining = v.items.map((it, i) => ({ it, i })).filter(({ i }) => placed[i] === undefined);
  const place = (i: number, bin: 0 | 1) => {
    const it = v.items[i];
    if (it.bin === bin) {
      setPlaced((p) => ({ ...p, [i]: bin }));
      setMsg({ ok: true, text: `${pick(phrases.correct)} ${it.why}` });
    } else {
      setMsg({ ok: false, text: pick(phrases.wrong) });
    }
  };
  return (
    <Frame title={v.title} hint={t('ضع كل بطاقة في السلة المناسبة.')}>
      <div className="sort">
        <ul className="sort__pool">
          {remaining.map(({ it, i }) => (
            <li key={i} className="sort__card">
              <span>{it.label}</span>
              <span className="sort__btns">
                <button type="button" className="btn btn--sm" onClick={() => place(i, 0)}>
                  {v.bins[0]}
                </button>
                <button type="button" className="btn btn--sm btn--alt" onClick={() => place(i, 1)}>
                  {v.bins[1]}
                </button>
              </span>
            </li>
          ))}
        </ul>
        <div className="sort__bins">
          {[0, 1].map((b) => (
            <div key={b} className={`sort__bin sort__bin--${b}`}>
              <strong>{v.bins[b]}</strong>
              <ul>
                {v.items.map((it, i) => (placed[i] === b ? <li key={i}>{it.label}</li> : null))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      {msg && (
        <p className={`sort__msg ${msg.ok ? 'is-ok' : 'is-no'}`} aria-live="polite">
          {msg.text}
        </p>
      )}
      <Ending show={remaining.length === 0} pose="happy">
        {pick(phrases.complete)}
      </Ending>
    </Frame>
  );
}

// ===== 9. طريق الاختيارات =====
function ChoicePath({ v }: { v: Extract<VisualExperience, { kind: 'choicePath' }> }) {
  const [k, setK] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const sc = v.scenarios[k];
  return (
    <Frame title={v.title} hint={t('اقرأ الموقف، واختر ماذا ستفعل، ثم انظر إلى أين يأخذك اختيارك.')}>
      {!done && (
        <div className="choice">
          <p className="choice__sit">
            <span className="chip">{t('موقف {a} من {b}', { a: k + 1, b: v.scenarios.length })}</span> {sc.situation}
          </p>
          <div className="choice__paths">
            {sc.choices.map((c, i) => (
              <button
                key={i}
                type="button"
                className={`choice__btn ${chosen === i ? (c.good ? 'is-ok' : 'is-warn') : ''}`}
                onClick={() => setChosen(i)}
              >
                <Icon name="path" size={28} /> {c.label}
              </button>
            ))}
          </div>
          {chosen !== null && (
            <div className={`choice__result ${sc.choices[chosen].good ? 'is-ok' : 'is-warn'}`} aria-live="polite">
              <p>{sc.choices[chosen].result}</p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  if (k + 1 < v.scenarios.length) {
                    setK(k + 1);
                    setChosen(null);
                  } else setDone(true);
                }}
              >
                {k + 1 < v.scenarios.length ? t('الموقف التالي') : t('انتهيت')}
              </button>
            </div>
          )}
        </div>
      )}
      {done && (
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            setK(0);
            setChosen(null);
            setDone(false);
          }}
        >
          {t('أعد التجربة')}
        </button>
      )}
      <Ending show={done} pose="point">
        {v.ending}
      </Ending>
    </Frame>
  );
}

// ===== 10. البيت واللبنة الأخيرة =====
function BuildHouse({ v }: { v: Extract<VisualExperience, { kind: 'buildHouse' }> }) {
  const [placed, setPlaced] = useState(false);
  const rows = 4;
  const cols = 6;
  const gap = { r: 1, c: 4 };
  return (
    <Frame title={v.title} hint={t('بيتٌ جميل بُني لبنة لبنة… لكن بقي فيه مكان فارغ واحد. هل تكمله؟')}>
      <svg viewBox="0 0 300 200" className="house-scene" role="img" aria-label={placed ? t('اكتمل البيت باللبنة الأخيرة') : t('بيت ينقصه لبنة واحدة')}>
        <rect width="300" height="200" rx="18" fill="#FBEFD3" />
        <path d="M40 70 L150 18 L260 70 Z" fill="#EF927E" />
        {Array.from({ length: rows }).map((_, r) =>
          Array.from({ length: cols }).map((__, c) => {
            const isGap = r === gap.r && c === gap.c;
            const x = 50 + c * 34 + (r % 2 ? 8 : 0);
            const y = 74 + r * 26;
            if (isGap)
              return (
                <rect
                  key={`${r}-${c}`}
                  x={x}
                  y={y}
                  width={30}
                  height={22}
                  rx={3}
                  fill={placed ? '#F3C969' : 'none'}
                  stroke={placed ? '#C99A2E' : '#C99A2E'}
                  strokeDasharray={placed ? undefined : '4 3'}
                  strokeWidth={2}
                  className={placed ? 'brick-in' : 'brick-gap'}
                />
              );
            return <rect key={`${r}-${c}`} x={x} y={y} width={30} height={22} rx={3} fill="#D9725C" opacity={0.85 + ((r + c) % 3) * 0.05} />;
          }),
        )}
        <rect x="40" y="178" width="220" height="6" rx="3" fill="#8B5E3C" />
      </svg>
      <div className="visual__controls">
        {!placed ? (
          <button type="button" className="btn btn--primary" onClick={() => setPlaced(true)}>
            {t('ضع اللبنة الأخيرة')}
          </button>
        ) : (
          <button type="button" className="btn btn--ghost" onClick={() => setPlaced(false)}>
            {t('أعد التجربة')}
          </button>
        )}
      </div>
      <Ending show={placed} pose="discover">
        {v.ending}
      </Ending>
    </Frame>
  );
}

// ===== 11. من الصوت العالي إلى همس القلب =====
function Whisper({ v }: { v: Extract<VisualExperience, { kind: 'whisper' }> }) {
  const [i, setI] = useState(0);
  const n = v.levels.length;
  const strength = n > 1 ? 1 - i / (n - 1) : 1;
  return (
    <Frame title={v.title} hint={t('حرّك المؤشر: من الصوت العالي إلى الهمس… ثم إلى الكلام الذي في القلب.')}>
      <svg viewBox="0 0 300 150" className="whisper-scene" aria-hidden="true">
        <rect width="300" height="150" rx="18" fill="#EAF4F3" />
        <circle cx="70" cy="75" r="26" fill="#EDB98F" />
        <path d="M58 70 a3 3 0 0 0 6 0 M76 70 a3 3 0 0 0 6 0" stroke="#2F2420" strokeWidth="3" fill="none" />
        <ellipse cx="70" cy="86" rx={2 + strength * 5} ry={1.5 + strength * 4} fill="#B5564A" />
        <g fill="none" stroke="#368F89" strokeLinecap="round" strokeWidth={2 + strength * 3} opacity={0.15 + strength * 0.85}>
          <path d="M108 60 Q116 75 108 90" />
          {strength > 0.3 && <path d="M124 50 Q136 75 124 100" />}
          {strength > 0.6 && <path d="M140 40 Q156 75 140 110" />}
        </g>
        <g transform="translate(200 40)">
          <path d="M35 0 C10 -10 -10 20 35 60 C80 20 60 -10 35 0 Z" fill="#EF927E" opacity={i === n - 1 ? 1 : 0.35} className={i === n - 1 ? 'heart-beat' : ''} />
        </g>
      </svg>
      <label className="range">
        <span className="sr-only">{t('قوة الصوت')}</span>
        <input type="range" min={0} max={n - 1} value={i} onChange={(e) => setI(Number(e.target.value))} aria-valuetext={v.levels[i]} />
      </label>
      <p className="growth-caption" aria-live="polite">
        <strong>{v.levels[i]}</strong> {t('— والله يسمعه ويعلمه.')}
      </p>
      <Ending show={i === n - 1} pose="reflect">
        {v.ending}
      </Ending>
    </Frame>
  );
}

// ===== 12. محطات الرحلة =====
function Stations({ v }: { v: Extract<VisualExperience, { kind: 'stations' }> }) {
  const [i, setI] = useState(0);
  return (
    <Frame title={v.title} hint={t('انتقل بين المحطات بهدوء، واقرأ كل محطة.')}>
      <ol className="stations">
        {v.stations.map((s, k) => (
          <li key={k} className={`station ${k === i ? 'is-on' : ''} ${k < i ? 'is-past' : ''}`}>
            <button type="button" onClick={() => setI(k)} aria-current={k === i ? 'step' : undefined}>
              <span className="station__dot">
                <Icon name={s.icon} size={30} />
              </span>
              <span className="station__label">{s.label}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="station__panel" aria-live="polite">
        <strong>{v.stations[i].label}</strong>
        <p>{v.stations[i].text}</p>
        <div className="visual__controls">
          <button type="button" className="btn btn--ghost" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>
            {t('المحطة السابقة')}
          </button>
          <button type="button" className="btn btn--primary" onClick={() => setI(Math.min(v.stations.length - 1, i + 1))} disabled={i === v.stations.length - 1}>
            {t('المحطة التالية')}
          </button>
        </div>
      </div>
      <p className="note">{v.note}</p>
    </Frame>
  );
}

export default function VisualExperienceView({ v }: { v: VisualExperience }) {
  switch (v.kind) {
    case 'chain':
      return <Chain v={v} />;
    case 'revealCards':
      return <RevealCards v={v} />;
    case 'invisibleLab':
      return <InvisibleLab v={v} />;
    case 'solarSystem':
      return <SolarSystem v={v} />;
    case 'cosmicTimeline':
      return <CosmicTimeline v={v} />;
    case 'growth':
      return <Growth v={v} />;
    case 'dayCycle':
      return <DayCycle v={v} />;
    case 'sortLab':
      return <SortLab v={v} />;
    case 'choicePath':
      return <ChoicePath v={v} />;
    case 'buildHouse':
      return <BuildHouse v={v} />;
    case 'whisper':
      return <Whisper v={v} />;
    case 'stations':
      return <Stations v={v} />;
  }
}
