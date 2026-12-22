import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { QuestionCard, MunirSays, usePageMeta } from '../components/ui';
import { ageGroups, categories } from '../content/categories';
import { journeys, questionBySlug, questions } from '../content';
import { phrases } from '../content/phrases';
import { isStrongMatch, searchQuestions } from '../lib/search';
import { useStore } from '../lib/storage';
import type { AgeGroup, Question } from '../content/types';
import { t } from '../lib/i18n';

export default function Explore() {
  usePageMeta(t('استكشف الأسئلة'), t('ابحث عن سؤالك أو تصفّح أسئلة مُنير حسب التصنيف والعمر.'));
  const [params, setParams] = useSearchParams();
  const { age, favorites } = useStore();
  const q = params.get('q') ?? '';
  const cat = params.get('c') ?? '';
  const ageF = (params.get('a') as AgeGroup | null) ?? '';
  const onlyFav = params.get('fav') === '1';

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(params);
    if (v) n.set(k, v);
    else n.delete(k);
    setParams(n, { replace: true });
  };

  const { list, hits } = useMemo(() => {
    let pool: Question[] = questions;
    if (cat) pool = pool.filter((x) => x.category === cat);
    if (ageF) pool = pool.filter((x) => x.ageGroups.includes(ageF));
    if (onlyFav) pool = pool.filter((x) => favorites.includes(x.slug));
    if (!q.trim()) return { list: pool, hits: [] };
    const h = searchQuestions(pool, q);
    return { list: h.map((x) => x.question), hits: h };
  }, [q, cat, ageF, onlyFav, favorites]);

  const strong = isStrongMatch(hits[0]);
  const noResult = q.trim() && list.length === 0;
  const closest = useMemo(() => {
    if (!noResult) return [];
    const wide = searchQuestions(questions, q);
    return (wide.length ? wide.map((x) => x.question) : questions.filter((x) => !age || x.ageGroups.includes(age))).slice(0, 4);
  }, [noResult, q, age]);

  return (
    <div className="container page">
      <h1>{t('استكشف الأسئلة')}</h1>
      <div className="filters" role="search">
        <div style={{ flex: '1 1 280px' }}>
          <label htmlFor="s" className="sr-only">
            {t('ابحث عن سؤال')}
          </label>
          <input id="s" className="search-input" style={{ width: '100%' }} type="search" value={q} onChange={(e) => set('q', e.target.value)} placeholder={t('ابحث: مثلًا «الدعاء» أو «الموت»')} />
        </div>
        <details className="more" open={!!(cat || ageF || onlyFav) || undefined}>
        <summary>{t('تصفية الأسئلة')}</summary>
        <div className="filter-group" role="group" aria-label={t('التصنيف')}>
          <button type="button" className={`filter-btn ${!cat ? 'is-on' : ''}`} aria-pressed={!cat} onClick={() => set('c', '')}>
            {t('الكل')}
          </button>
          {categories.map((c) => (
            <button key={c.slug} type="button" className={`filter-btn ${cat === c.slug ? 'is-on' : ''}`} aria-pressed={cat === c.slug} onClick={() => set('c', c.slug)}>
              {c.title}
            </button>
          ))}
        </div>
        <div className="filter-group" role="group" aria-label={t('الفئة العمرية')}>
          <button type="button" className={`filter-btn ${!ageF ? 'is-on' : ''}`} aria-pressed={!ageF} onClick={() => set('a', '')}>
            {t('كل الأعمار')}
          </button>
          {ageGroups.map((g) => (
            <button key={g.id} type="button" className={`filter-btn ${ageF === g.id ? 'is-on' : ''}`} aria-pressed={ageF === g.id} onClick={() => set('a', g.id)}>
              {g.short}
            </button>
          ))}
          <button type="button" className={`filter-btn ${onlyFav ? 'is-on' : ''}`} aria-pressed={onlyFav} onClick={() => set('fav', onlyFav ? '' : '1')}>
            {t('♥ المفضلة')}
          </button>
        </div>
        </details>
      </div>

      {!q.trim() && !cat && !ageF && !onlyFav && (
        <details className="more more--card">
          <summary>{t('رحلات تعليمية مقترحة')}</summary>
          <div className="grid grid--journeys">
            {journeys.map((j) => (
              <Link key={j.id} to={`/q/${j.slugs[0]}`} className="journey">
                <h3>{j.title}</h3>
                <p>{j.desc}</p>
                <ol>
                  {j.slugs.map((s) => (
                    <li key={s}>{questionBySlug(s)?.title}</li>
                  ))}
                </ol>
              </Link>
            ))}
          </div>
          <p className="tour-offer">
            {t('أو ابدأ الرحلة الكاملة')}: {t('كل الأسئلة بالترتيب، سؤالًا بعد سؤال.')}{' '}
            <Link className="btn btn--ghost btn--sm" to={`/q/${questions[0].slug}?tour=all`}>{t('ابدأ الرحلة الكاملة')}</Link>
          </p>
        </details>
      )}

      {q.trim() && list.length > 0 && !strong && (
        <MunirSays pose="think" expression="think" size={100}>
          {t('لم أجد سؤالًا مطابقًا تمامًا، لكن هذه أقرب الأسئلة إلى سؤالك. وإن لم تجد ما تريد فاطلب مساعدة الوالدين للبحث معًا.')}
        </MunirSays>
      )}

      <p aria-live="polite" className="muted">
        {list.length === 1 ? t('سؤال واحد') : list.length === 2 ? t('سؤالان') : list.length <= 10 ? t("{n} أسئلة", { n: list.length }) : t("{n} سؤالًا", { n: list.length })}
      </p>
      <div className="grid grid--qs">
        {list.map((x) => (
          <QuestionCard key={x.slug} q={x} />
        ))}
      </div>

      {noResult && (
        <div className="empty">
          <MunirSays pose="encourage" size={120} say={[phrases.noResult]}>
            {phrases.noResult}
          </MunirSays>
          {closest.length > 0 && (
            <>
              <h2>{t('ربما يعجبك أحد هذه الأسئلة')}</h2>
              <div className="grid grid--qs">
                {closest.map((x) => (
                  <QuestionCard key={x.slug} q={x} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
      {!q.trim() && list.length === 0 && (
        <div className="empty">
          <p>{t('لا توجد أسئلة بهذه المرشحات. جرّب تغيير التصنيف أو العمر.')}</p>
        </div>
      )}
    </div>
  );
}
