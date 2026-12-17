import { useEffect, useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Munir, { type MunirExpression, type MunirPose } from './Munir';
import CategoryArt from './CategoryArt';
import { ageGroups, categoryBySlug, reviewStatusInfo } from '../content/categories';
import type { AgeGroup, Question, ReviewStatus } from '../content/types';
import { actions, useStore } from '../lib/storage';
import { hasVoice, speak, stopVoice, useVoice } from '../lib/voice';
import { lang as pageLang, t } from '../lib/i18n';

/** مُنير مع فقاعة كلام: الطريقة الوحيدة التي «يتحدث» بها مُنير في الموقع */
export function MunirSays({
  pose = 'idle',
  expression,
  children,
  size = 120,
  live = false,
  say,
  className = '',
}: {
  pose?: MunirPose;
  expression?: MunirExpression;
  children: ReactNode;
  size?: number;
  /** يُعلن الكلام لقارئات الشاشة عند تغيّره (للتغذية الراجعة) */
  live?: boolean;
  /** النصوص الحرفية التي يقولها مُنير بصوته؛ يظهر زر «استمع» فقط إن وُجدت ملفاتها */
  say?: string[];
  className?: string;
}) {
  const voice = useVoice();
  const id = useId();
  const lang = pageLang;
  const available = !!say && voice.ready && say.some((t) => hasVoice(lang, t));
  const playing = voice.playing === id;
  useEffect(() => () => { if (voice.playing === id) stopVoice(); }, [voice.playing, id]);
  return (
    <div className={`munir-says ${className}`}>
      <div className="munir-says__char">
        <Munir pose={pose} expression={expression} size={size} speaking={playing} />
      </div>
      <div className="bubble" aria-live={live ? 'polite' : undefined}>
        <span className="sr-only">{t('مُنير يقول:')} </span>
        {children}
        {available && (
          <button type="button" className={`listen-btn ${playing ? 'is-on' : ''}`} aria-pressed={playing} onClick={() => (playing ? stopVoice() : speak(id, lang, say!))}>
            <span aria-hidden="true">{playing ? '⏹' : '🔊'}</span> {playing ? t('إيقاف') : t('استمع إلى مُنير')}
          </button>
        )}
      </div>
    </div>
  );
}

export function ReviewBadge({ status, withDesc = false }: { status: ReviewStatus; withDesc?: boolean }) {
  const info = reviewStatusInfo[status];
  return (
    <span className={`review-badge review-badge--${info.tone}`} title={info.desc}>
      <span aria-hidden="true">●</span> {t('حالة المحتوى:')} {info.label}
      {withDesc && <span className="review-badge__desc"> — {info.desc}</span>}
    </span>
  );
}

export function FavoriteButton({ slug, compact = false }: { slug: string; compact?: boolean }) {
  const { favorites } = useStore();
  const on = favorites.includes(slug);
  return (
    <button
      type="button"
      className={`fav-btn ${on ? 'is-on' : ''} ${compact ? 'fav-btn--compact' : ''}`}
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        actions.toggleFavorite(slug);
      }}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M12 20 C4 14 3 9 6 6 C8.5 3.5 11 5 12 7 C13 5 15.5 3.5 18 6 C21 9 20 14 12 20 Z"
          fill={on ? '#EF927E' : 'none'}
          stroke="#EF927E"
          strokeWidth="2"
        />
      </svg>
      <span className={compact ? 'sr-only' : ''}>{on ? t('في المفضلة') : t('أضف إلى المفضلة')}</span>
    </button>
  );
}

export function QuestionCard({ q }: { q: Question }) {
  const { completed, progress } = useStore();
  const cat = categoryBySlug(q.category)!;
  const done = !!completed[q.slug];
  const started = !done && (progress[q.slug] ?? 0) > 0;
  return (
    <article className="q-card" style={{ ['--cat' as string]: cat.color }}>
      <Link to={`/q/${q.slug}`} className="q-card__link">
        <span className="q-card__cat">{cat.title}</span>
        <h3 className="q-card__title">{q.title}</h3>
        <span className="q-card__ages">
          {q.ageGroups.map((a) => (
            <span key={a} className="chip chip--sm">
              {ageGroups.find((g) => g.id === a)!.short}
            </span>
          ))}
        </span>
        {done && <span className="q-card__state q-card__state--done">{t('✓ أكملتها')}</span>}
        {started && <span className="q-card__state">{t('بدأتها')}</span>}
      </Link>
      <FavoriteButton slug={q.slug} compact />
    </article>
  );
}

export function CategoryCard({ slug, count }: { slug: Question['category']; count: number }) {
  const c = categoryBySlug(slug)!;
  return (
    <Link to={`/category/${slug}`} className="cat-card" style={{ ['--cat' as string]: c.color }}>
      <CategoryArt slug={slug} className="cat-card__art" />
      <span className="cat-card__body">
        <span className="cat-card__title">{c.title}</span>
        <span className="cat-card__short">{c.short}</span>
        <span className="cat-card__count">{t('{n} أسئلة', { n: count })}</span>
      </span>
    </Link>
  );
}

export function AgePicker({ compact = false }: { compact?: boolean }) {
  const { age } = useStore();
  return (
    <div className={`age-picker ${compact ? 'age-picker--compact' : ''}`} role="radiogroup" aria-label={t('اختر عمرك')}>
      {ageGroups.map((g) => (
        <button
          key={g.id}
          type="button"
          role="radio"
          aria-checked={age === g.id}
          className={`age-btn ${age === g.id ? 'is-on' : ''}`}
          onClick={() => actions.setAge(age === g.id ? null : (g.id as AgeGroup))}
        >
          <span className="age-btn__n">{g.short}</span>
          {!compact && <span className="age-btn__d">{g.desc}</span>}
        </button>
      ))}
    </div>
  );
}

const SITE = t('مُنير');
export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : `${SITE} | ${t('كل سؤال بداية نور')}`;
    if (description) {
      document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    }
  }, [title, description]);
}

export function SectionTitle({ kicker, children, id }: { kicker?: string; children: ReactNode; id?: string }) {
  return (
    <div className="section-title">
      {kicker && <span className="section-title__kicker">{kicker}</span>}
      <h2 id={id}>{children}</h2>
    </div>
  );
}

/** زر استماع مستقل لنص واحد (مثل الإجابة المبسطة). لا يظهر إلا إذا وُجد الملف الصوتي. */
export function ListenButton({ text }: { text: string }) {
  const voice = useVoice();
  const id = useId();
  const playing = voice.playing === id;
  useEffect(() => () => { stopVoice(); }, [text]);
  if (!voice.ready || !hasVoice(pageLang, text)) return null;
  return (
    <button type="button" className={`listen-btn ${playing ? 'is-on' : ''}`} aria-pressed={playing} onClick={() => (playing ? stopVoice() : speak(id, pageLang, [text]))}>
      <span aria-hidden="true">{playing ? '⏹' : '🔊'}</span> {playing ? t('إيقاف') : t('استمع إلى مُنير')}
    </button>
  );
}
