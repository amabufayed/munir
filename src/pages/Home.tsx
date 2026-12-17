import { useMemo, useState, type FormEvent } from 'react';
import { DownloadApp } from '../components/DownloadApp';
import { Link, useNavigate } from 'react-router-dom';
import Munir from '../components/Munir';
import { AgePicker, CategoryCard, ListenButton, QuestionCard, SectionTitle, usePageMeta } from '../components/ui';
import { categories } from '../content/categories';
import { journeys, questionBySlug, questions } from '../content';
import { phrases, pick } from '../content/phrases';
import { useStore } from '../lib/storage';
import { t } from '../lib/i18n';

export default function Home() {
  usePageMeta('', t('مُنير منصة تعليمية إسلامية تفاعلية مجانية تساعد الأطفال من 4 إلى 12 سنة على اكتشاف إجابات أسئلتهم الكبرى، وتساعد الوالدين على الحوار معهم.'));
  const nav = useNavigate();
  const { visits, lastVisited, completed, age } = useStore();
  const [q, setQ] = useState('');
  const [pose, setPose] = useState<'welcome' | 'listen' | 'happy'>('welcome');
  const greet = useMemo(() => pick(visits > 1 ? phrases.greetBack : phrases.greet), [visits]);

  const suggested = useMemo(() => {
    const pool = questions.filter((x) => !age || x.ageGroups.includes(age));
    const start = (visits * 3) % Math.max(pool.length, 1);
    return [...pool.slice(start), ...pool.slice(0, start)].slice(0, 5);
  }, [age, visits]);

  const last = lastVisited ? questionBySlug(lastVisited) : undefined;
  const lastDone = last ? !!completed[last.slug] : false;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    nav(q.trim() ? `/explore?q=${encodeURIComponent(q.trim())}` : '/explore');
  };

  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div>
            <h1>{t('أهلًا بك في عالم مُنير!')}</h1>
            <p className="hero__sub">{t('هنا نكتشف معًا أجمل الأسئلة وأروع الإجابات.')}</p>
            <div className="hero__actions">
              <Link to="/explore" className="btn btn--primary btn--lg">
                {t('هيا نكتشف!')}
              </Link>
              <Link to="/parents" className="btn btn--ghost btn--lg">
                {t('دليل الوالدين')}
              </Link>
            </div>
            <form className="ask-box" onSubmit={submit} role="search">
              <label htmlFor="ask">{t('ما السؤال الذي يدور في بالك؟')}</label>
              <div className="ask-row">
                <input
                  id="ask"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onFocus={() => setPose('listen')}
                  onBlur={() => setPose('welcome')}
                  placeholder={t('مثلًا: لماذا لا نرى الله؟')}
                  autoComplete="off"
                />
                <button type="submit" className="btn btn--gold">
                  {t('اسأل مُنير')}
                </button>
              </div>
              <div className="suggest" aria-label={t('أسئلة يقترحها مُنير')}>
                {suggested.slice(0, 3).map((s) => (
                  <Link key={s.slug} to={`/q/${s.slug}`}>
                    {s.title}
                  </Link>
                ))}
              </div>
            </form>
          </div>
          <div className="hero__stage" onMouseEnter={() => setPose('happy')} onMouseLeave={() => setPose('welcome')}>
            <div className="hero__sun" aria-hidden="true" />
            <div className="hero__munir">
              <Munir pose={pose} size={260} title={t('مُنير يرحّب بك')} />
            </div>
          </div>
        </div>
        <div className="container">
          <div className="bubble" style={{ maxWidth: 640, marginInline: 'auto', marginTop: '1rem' }}>
            <span className="sr-only">{t('مُنير يقول:')} </span>
            {greet}
            <div><ListenButton text={greet} /></div>
          </div>
        </div>
      </section>

      {last && (
        <section className="section container" aria-labelledby="cont">
          <div className="continue">
            <div>
              <h2 id="cont" style={{ fontSize: '1.3rem', margin: 0 }}>
                {lastDone ? t('أكملت آخر رحلة. هل نبدأ رحلة جديدة؟') : t('تابع من حيث توقفت')}
              </h2>
              <p style={{ margin: 0 }}>{last.title}</p>
            </div>
            <Link to={`/q/${last.slug}`} className="btn btn--primary">
              {lastDone ? t('راجع الرحلة') : t('أكمل الرحلة')}
            </Link>
          </div>
        </section>
      )}

      <section className="section container" aria-labelledby="age-h">
        <SectionTitle kicker={t('للبداية')} id="age-h">
          {t('كم عمرك؟')}
        </SectionTitle>
        <p className="muted">{t('نختار لك مستوى الشرح الأنسب. يمكنك تغييره في أي وقت، وكل المحتوى متاح للجميع.')}</p>
        <AgePicker />
      </section>

      <section className="section container" aria-labelledby="cats-h">
        <SectionTitle kicker={t('التصنيفات')} id="cats-h">
          {t('اختر عالمًا لتستكشفه')}
        </SectionTitle>
        <div className="grid grid--cats">
          {categories.map((c) => (
            <CategoryCard key={c.slug} slug={c.slug} count={questions.filter((x) => x.category === c.slug).length} />
          ))}
        </div>
      </section>

      <section className="section container" aria-labelledby="sug-h">
        <SectionTitle kicker={t('مُنير يقترح')} id="sug-h">
          {t('أسئلة مناسبة لك')}
        </SectionTitle>
        <div className="grid grid--qs">
          {suggested.map((s) => (
            <QuestionCard key={s.slug} q={s} />
          ))}
        </div>
      </section>

      <section className="section container" aria-labelledby="jr-h">
        <SectionTitle kicker={t('رحلات')} id="jr-h">
          {t('رحلات تعليمية مقترحة')}
        </SectionTitle>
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
        <DownloadApp />
        <p className="tour-offer">
          {t('أو ابدأ الرحلة الكاملة')}: {t('كل الأسئلة بالترتيب، سؤالًا بعد سؤال.')}{' '}
          <Link className="btn btn--ghost btn--sm" to={`/q/${questions[0].slug}?tour=all`}>{t('ابدأ الرحلة الكاملة')}</Link>
        </p>
      </section>

      <section className="section container">
        <div className="cta-parents">
          <div>
            <h2>{t('للأب والأم')}</h2>
            <p style={{ margin: 0 }}>{t('إجابات مقترحة لكل سؤال، وما ينبغي تجنبه، وأدلة موثقة، ودليل «كيف أجيب عن أسئلة طفلي؟».')}</p>
          </div>
          <Link to="/parents" className="btn btn--gold">
            {t('افتح دليل الوالدين')}
          </Link>
        </div>
      </section>
    </>
  );
}
