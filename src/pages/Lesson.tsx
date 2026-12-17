import { useEffect, useMemo, useState } from 'react';
import { FeedbackNote } from '../components/FeedbackForm';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ActivityCard } from '../activities/Activities';
import Icon from '../components/Icon';
import { FavoriteButton, ListenButton, MunirSays, QuestionCard, usePageMeta } from '../components/ui';
import { ageGroups, categoryBySlug } from '../content/categories';
import { questionBySlug, questions as allQuestions, questionsByCategory } from '../content';
import { phrases, pick } from '../content/phrases';
import { actions, useStore } from '../lib/storage';
import VisualExperienceView from '../visuals/Visuals';
import { NotFound } from './Static';
import { t } from '../lib/i18n';

type Level = 'simple' | 'intermediate' | 'advanced';
const levels: { id: Level; label: string }[] = [
  { id: 'simple', label: t('لنفهم ببساطة') },
  { id: 'intermediate', label: t('لنفهم أكثر') },
  { id: 'advanced', label: t('لنكتشف بعمق') },
];

const steps = [
  ['welcome', t('مُنير يستقبلك')],
    ['think', t('ماذا تعتقد؟')],
    ['answer', t('الإجابة')],
    ['visual', t('التجربة')],
    ['examples', t('أمثلة')],
    ['test', t('اختبر فهمك')],
    ['reflect', t('لحظة تأمل')],
    ['next', t('ماذا بعد؟')],
] as const;

export default function Lesson() {
  const { slug = '' } = useParams();
  const q = questionBySlug(slug);
  usePageMeta(q?.title ?? t('غير موجود'), q?.simpleAnswer);
  if (!q) return <NotFound />;
  return <LessonBody key={q.slug} slug={q.slug} />;
}

function LessonBody({ slug }: { slug: string }) {
  const q = questionBySlug(slug)!;
  const cat = categoryBySlug(q.category)!;
  const { age, activitiesSolved, completed, reflections } = useStore();
  const defaultLevel: Level = (age === '10-12' || age === '12+') ? 'advanced' : age === '7-9' ? 'intermediate' : 'simple';
  const [level, setLevel] = useState<Level>(defaultLevel);
  const [thought, setThought] = useState<number | null>(null);
  const [showOthers, setShowOthers] = useState(false);

  const { required, others } = useMemo(() => {
    const suited = q.activities.filter((a) => !a.ages || !age || a.ages.includes(age));
    const req = suited.length ? suited : q.activities;
    return { required: req, others: q.activities.filter((a) => !req.includes(a)) };
  }, [q, age]);

  const allSolved = required.every((a) => activitiesSolved[a.id]);
  const done = !!completed[slug];
  const cheer = useMemo(() => pick(phrases.complete), []);

  useEffect(() => {
    actions.setProgress(slug, 1);
  }, [slug]);
  useEffect(() => {
    if (thought !== null) actions.setProgress(slug, 2);
  }, [thought, slug]);
  useEffect(() => {
    if (allSolved) {
      actions.setProgress(slug, 6);
      actions.complete(slug);
    }
  }, [allSolved, slug]);

  // «الرحلة الكاملة» خيار إضافي: كل الأسئلة بالترتيب، تُحمَل في الرابط ?tour=all ولا تغيّر المسار الأساسي
  const [params] = useSearchParams();
  const tour = params.get('tour') === 'all';
  const tourIdx = allQuestions.findIndex((x) => x.slug === slug);
  const tourPrev = tourIdx > 0 ? allQuestions[tourIdx - 1] : undefined;
  const tourNext = tourIdx >= 0 && tourIdx < allQuestions.length - 1 ? allQuestions[tourIdx + 1] : undefined;

  const siblings = questionsByCategory(q.category);
  const idx = siblings.findIndex((x) => x.slug === slug);
  const prev = idx > 0 ? siblings[idx - 1] : undefined;
  const next = idx < siblings.length - 1 ? siblings[idx + 1] : undefined;
  const related = q.relatedQuestions.map(questionBySlug).filter((x): x is NonNullable<typeof x> => !!x);
  const answerText = level === 'simple' ? q.simpleAnswer : level === 'intermediate' ? q.intermediateAnswer : q.advancedAnswer;
  const solvedCount = required.filter((a) => activitiesSolved[a.id]).length;

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 900 }}>
        <nav className="crumbs" aria-label={t('مسار التنقل')}>
          <Link to="/explore">{t('الأسئلة')}</Link> › <Link to={`/category/${cat.slug}`}>{cat.title}</Link>
        </nav>
        {tour && (
          <div className="tour-bar" role="status">
            <span>{t('الرحلة الكاملة: السؤال {n} من {total}', { n: tourIdx + 1, total: allQuestions.length })}</span>
            <Link to={`/q/${slug}`}>{t('إنهاء الرحلة')}</Link>
          </div>
        )}
        <div className="lesson-head">
          <h1 style={{ margin: 0 }}>{q.title}</h1>
        </div>
        <div className="lesson-head">
          {q.ageGroups.map((a) => (
            <span key={a} className="chip">
              {ageGroups.find((g) => g.id === a)!.label}
            </span>
          ))}
          <FavoriteButton slug={slug} />
          {done && <span className="chip" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>{t('✓ أكملت هذه الرحلة')}</span>}
        </div>
        <FeedbackNote />
        <ol className="progress-steps" aria-label={t('مراحل الرحلة')}>
          {steps.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); }}>{label}</a>
            </li>
          ))}
        </ol>

        <section id="welcome" className="lesson-section" aria-labelledby="h-welcome">
          <h2 id="h-welcome"><span className="num">1</span> {t('مُنير يستقبلك')}</h2>
          <MunirSays pose="welcome" size={140} say={[q.introduction.munir, q.introduction.warmUp]}>
            {q.introduction.munir}
            <p>{q.introduction.warmUp}</p>
          </MunirSays>
        </section>

        <section id="think" className="lesson-section" aria-labelledby="h-think">
          <h2 id="h-think"><span className="num">2</span> {t('ماذا تعتقد؟')}</h2>
          <MunirSays pose={thought === null ? 'think' : 'happy'} expression={thought === null ? 'think' : 'happy'} size={110} say={[q.introduction.thinkFirst.prompt]}>
            {q.introduction.thinkFirst.prompt}
          </MunirSays>
          <div className="think-options">
            {q.introduction.thinkFirst.options.map((o, i) => (
              <button key={i} type="button" className={`option ${thought === i ? 'is-sel' : ''}`} aria-pressed={thought === i} onClick={() => setThought(i)}>
                {o}
              </button>
            ))}
          </div>
          {thought !== null && (
            <MunirSays pose="point" size={100} live say={[q.introduction.thinkFirst.reply]}>
              {q.introduction.thinkFirst.reply}
            </MunirSays>
          )}
        </section>

        <section id="answer" className="lesson-section" aria-labelledby="h-answer">
          <h2 id="h-answer"><span className="num">3</span> {t('الإجابة')}</h2>
          <div className="level-tabs" role="tablist" aria-label={t('مستوى الشرح')}>
            {levels.map((l) => (
              <button key={l.id} type="button" role="tab" aria-selected={level === l.id} className={`tab ${level === l.id ? 'is-on' : ''}`} onClick={() => setLevel(l.id)}>
                {l.label}
              </button>
            ))}
          </div>
          <p className="answer-text" role="tabpanel">{answerText}</p>
          <ListenButton text={answerText} />
          {age && <p className="muted">{t('فتحنا لك المستوى المناسب لعمرك، ويمكنك قراءة المستويات الأخرى.')}</p>}
        </section>

        <section id="visual" className="lesson-section" aria-labelledby="h-visual">
          <h2 id="h-visual"><span className="num">4</span> {t('التجربة البصرية')}</h2>
          <VisualExperienceView v={q.visualExperience} />
        </section>

        <section id="examples" className="lesson-section" aria-labelledby="h-ex">
          <h2 id="h-ex"><span className="num">5</span> {t('أمثلة من الحياة')}</h2>
          <div className="examples">
            {q.examples.map((e, i) => (
              <div key={i} className="example">
                <Icon name={e.icon} size={44} />
                <div>
                  <h3>{e.title}</h3>
                  <p>{e.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="test" className="lesson-section" aria-labelledby="h-test">
          <h2 id="h-test"><span className="num">6</span> {t('اختبر فهمك')}</h2>
          <p className="muted">{t('أنجزت {n} من {total}', { n: solvedCount, total: required.length })}</p>
          {required.map((a, i) => (
            <ActivityCard key={a.id} activity={a} index={i} />
          ))}
          {others.length > 0 && (
            <>
              <button type="button" className="btn btn--ghost btn--sm" aria-expanded={showOthers} onClick={() => setShowOthers((v) => !v)}>
                {showOthers ? t('إخفاء') : t('تحديات إضافية لأعمار أخرى')} ({others.length})
              </button>
              {showOthers && others.map((a, i) => <ActivityCard key={a.id} activity={a} index={required.length + i} />)}
            </>
          )}
          {allSolved && (
            <MunirSays pose="happy" size={120} live say={[cheer]}>
              {cheer}
            </MunirSays>
          )}
        </section>

        <section id="reflect" className="lesson-section reflection" aria-labelledby="h-ref">
          <h2 id="h-ref"><span className="num">7</span> {t('لحظة تأمل')}</h2>
          <MunirSays pose="reflect" size={120} say={[q.reflectionQuestion]}>
            {q.reflectionQuestion}
          </MunirSays>
          <div className="reflect-done">
            {reflections[slug] ? (
              <span className="chip">{t('✓ تأملت في هذا السؤال')}</span>
            ) : (
              <button type="button" className="btn btn--primary" onClick={() => actions.reflect(slug)}>
                {t('تأمّلتُ في ذلك')}
              </button>
            )}
          </div>
        </section>

        <section id="next" className="lesson-section" aria-labelledby="h-next">
          <h2 id="h-next"><span className="num">8</span> {t('ماذا نكتشف بعد ذلك؟')}</h2>
          <div className="related">
            {related.map((r) => (
              <QuestionCard key={r.slug} q={r} />
            ))}
          </div>
          {tour && (
            <div className="lesson-nav tour-nav" style={{ marginTop: '1rem' }}>
              {tourPrev ? <Link className="btn btn--ghost" to={`/q/${tourPrev.slug}?tour=all`}>← {t('السؤال السابق')}</Link> : <span />}
              {tourNext ? (
                <Link className="btn btn--primary btn--lg" to={`/q/${tourNext.slug}?tour=all`}>{t('السؤال التالي')}: {tourNext.title} →</Link>
              ) : (
                <Link className="btn btn--gold btn--lg" to="/">{t('أنهيت الرحلة الكاملة! أحسنت يا بطل.')} {t('العودة إلى الرئيسية')}</Link>
              )}
            </div>
          )}
          <div className="lesson-nav" style={{ marginTop: '1rem' }}>
            {prev ? <Link className="btn btn--ghost" to={`/q/${prev.slug}`}>← {prev.title}</Link> : <span />}
            {next ? <Link className="btn btn--ghost" to={`/q/${next.slug}`}>{next.title} →</Link> : <span />}
          </div>
        </section>

        <div className="cta-parents">
          <div>
            <h2>{t('للأب أو الأم')}</h2>
            <p style={{ margin: 0 }}>{t('الشرح التربوي، والإجابة المقترحة لعمر طفلك، وما ينبغي تجنبه، والأدلة الشرعية.')}</p>
          </div>
          <Link to={`/parents/${slug}`} className="btn btn--gold">
            {t('دليل الوالدين لهذا السؤال')}
          </Link>
        </div>
      </div>
    </div>
  );
}
