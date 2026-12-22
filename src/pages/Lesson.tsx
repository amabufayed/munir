import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ActivityCard } from '../activities/Activities';
import Icon from '../components/Icon';
import { FavoriteButton, ListenButton, MunirSays, QuestionCard, usePageMeta } from '../components/ui';
import { questionBySlug, questions as allQuestions } from '../content';
import { phrases, pick } from '../content/phrases';
import { nextQuestion } from '../lib/next';
import { actions, useStore } from '../lib/storage';
import { stopVoice } from '../lib/voice';
import VisualExperienceView from '../visuals/Visuals';
import { NotFound } from './Static';
import { t } from '../lib/i18n';

type Level = 'simple' | 'intermediate' | 'advanced';
const levels: { id: Level; label: string }[] = [
  { id: 'simple', label: t('لنفهم ببساطة') },
  { id: 'intermediate', label: t('لنفهم أكثر') },
  { id: 'advanced', label: t('لنكتشف بعمق') },
];

export default function Lesson() {
  const { slug = '' } = useParams();
  const q = questionBySlug(slug);
  usePageMeta(q?.title ?? t('غير موجود'), q?.simpleAnswer);
  if (!q) return <NotFound />;
  return <LessonBody key={q.slug} slug={q.slug} />;
}

function LessonBody({ slug }: { slug: string }) {
  const q = questionBySlug(slug)!;
  const { age, activitiesSolved, completed, progress, reflections } = useStore();
  const defaultLevel: Level = (age === '10-12' || age === '12+') ? 'advanced' : age === '7-9' ? 'intermediate' : 'simple';
  const [level, setLevel] = useState<Level>(defaultLevel);
  const [thought, setThought] = useState<number | null>(null);
  const [showOthers, setShowOthers] = useState(false);
  const [showLevels, setShowLevels] = useState(false);

  const { required, others } = useMemo(() => {
    const suited = q.activities.filter((a) => !a.ages || !age || a.ages.includes(age));
    const req = suited.length ? suited : q.activities;
    return { required: req, others: q.activities.filter((a) => !req.includes(a)) };
  }, [q, age]);

  const allSolved = required.every((a) => activitiesSolved[a.id]);
  const cheer = useMemo(() => pick(phrases.complete), []);

  // شاشة واحدة لكل خطوة، وكل نشاط في شاشة وحده. الأقسام تبقى محمّلة (hidden) كي لا تضيع إجابات الطفل عند الرجوع.
  const TEST = 5;
  const REFLECT = TEST + required.length;
  const LAST = REFLECT + 1;
  // العودة إلى رحلة لم تكتمل تبدأ من آخر خطوة، ولا تتجاوز أول نشاط
  const [step, setStep] = useState(() => (completed[slug] ? 0 : Math.min(Math.max((progress[slug] ?? 1) - 1, 0), TEST)));
  const stage = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const go = (n: number) => {
    stopVoice();
    moved.current = true;
    setStep(Math.min(Math.max(n, 0), LAST));
  };
  useEffect(() => {
    actions.setProgress(slug, step + 1);
    if (!moved.current) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
    stage.current?.focus({ preventScroll: true });
  }, [slug, step]);
  useEffect(() => {
    if (allSolved) {
      actions.complete(slug);
    }
  }, [allSolved, slug]);

  // «الرحلة الكاملة» خيار إضافي: كل الأسئلة بالترتيب، تُحمَل في الرابط ?tour=all ولا تغيّر المسار الأساسي
  const [params] = useSearchParams();
  const tour = params.get('tour') === 'all';
  const tourIdx = allQuestions.findIndex((x) => x.slug === slug);
  const tourNext = tourIdx >= 0 && tourIdx < allQuestions.length - 1 ? allQuestions[tourIdx + 1] : undefined;

  const related = q.relatedQuestions.map(questionBySlug).filter((x): x is NonNullable<typeof x> => !!x);
  const answerText = level === 'simple' ? q.simpleAnswer : level === 'intermediate' ? q.intermediateAnswer : q.advancedAnswer;
  const following = tour ? tourNext : nextQuestion({ age, completed }, slug);

  return (
    <div className="page lesson">
      <div className="container" style={{ maxWidth: 720 }}>
        <div className="lesson-top">
          <Link to="/" className="icon-btn" aria-label={t('العودة إلى الرئيسية')}>
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M4 11 L12 4 L20 11 V20 H14.5 V14 H9.5 V20 H4 Z" /></svg>
          </Link>
          <div className="lesson-bar" role="progressbar" aria-label={t('مراحل الرحلة')} aria-valuemin={1} aria-valuemax={LAST + 1} aria-valuenow={step + 1}>
            <span style={{ width: `${((step + 1) / (LAST + 1)) * 100}%` }} />
          </div>
          <FavoriteButton slug={slug} compact />
        </div>
        {tour && (
          <div className="tour-bar" role="status">
            <span>{t('الرحلة الكاملة: السؤال {n} من {total}', { n: tourIdx + 1, total: allQuestions.length })}</span>
            <Link to={`/q/${slug}`}>{t('إنهاء الرحلة')}</Link>
          </div>
        )}
        <h1 className={step === 0 ? 'lesson-title' : 'lesson-title lesson-title--small'}>{q.title}</h1>

        <div ref={stage} tabIndex={-1} className="lesson-stage">
          <section hidden={step !== 0} className="lesson-section">
            <h2 className="sr-only">{t('مُنير يستقبلك')}</h2>
            <MunirSays className="munir-says--stack" pose="welcome" size={110} say={[q.introduction.munir, q.introduction.warmUp]}>
              {q.introduction.munir}
              <p>{q.introduction.warmUp}</p>
            </MunirSays>
          </section>

          <section hidden={step !== 1} className="lesson-section">
            <h2>{t('ماذا تعتقد؟')}</h2>
            {thought === null ? (
              <MunirSays pose="think" expression="think" size={100} say={[q.introduction.thinkFirst.prompt]}>
                {q.introduction.thinkFirst.prompt}
              </MunirSays>
            ) : (
              <MunirSays pose="point" size={100} live say={[q.introduction.thinkFirst.reply]}>
                {q.introduction.thinkFirst.reply}
              </MunirSays>
            )}
            <div className="think-options">
              {q.introduction.thinkFirst.options.map((o, i) => (
                <button key={i} type="button" className={`option ${thought === i ? 'is-sel' : ''}`} aria-pressed={thought === i} onClick={() => setThought(i)}>
                  {o}
                </button>
              ))}
            </div>
          </section>

          <section hidden={step !== 2} className="lesson-section">
            <h2>{t('الإجابة')}</h2>
            <ListenButton text={answerText} />
            <p className="answer-text">{answerText}</p>
            <button type="button" className="link-btn" aria-expanded={showLevels} onClick={() => setShowLevels((v) => !v)}>
              {t('شرح آخر')}
            </button>
            {showLevels && (
              <div className="level-tabs" role="group" aria-label={t('مستوى الشرح')}>
                {levels.map((l) => (
                  <button key={l.id} type="button" aria-pressed={level === l.id} className={`tab ${level === l.id ? 'is-on' : ''}`} onClick={() => setLevel(l.id)}>
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </section>

          <section hidden={step !== 3} className="lesson-section">
            <h2>{t('التجربة البصرية')}</h2>
            <VisualExperienceView v={q.visualExperience} />
          </section>

          <section hidden={step !== 4} className="lesson-section">
            <h2>{t('أمثلة من الحياة')}</h2>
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

          {required.map((a, i) => (
            <section key={a.id} hidden={step !== TEST + i} className="lesson-section">
              <h2>{t('اختبر فهمك')}</h2>
              <ActivityCard activity={a} index={i} />
              {i === required.length - 1 && others.length > 0 && (
                <>
                  <button type="button" className="link-btn" aria-expanded={showOthers} onClick={() => setShowOthers((v) => !v)}>
                    {showOthers ? t('إخفاء') : t('تحديات إضافية لأعمار أخرى')} ({others.length})
                  </button>
                  {showOthers && others.map((o, k) => <ActivityCard key={o.id} activity={o} index={required.length + k} />)}
                </>
              )}
            </section>
          ))}

          <section hidden={step !== REFLECT} className="lesson-section">
            <h2>{t('لحظة تأمل')}</h2>
            <MunirSays pose="reflect" size={120} say={[q.reflectionQuestion]}>
              {q.reflectionQuestion}
            </MunirSays>
            {reflections[slug] ? (
              <span className="chip">{t('✓ تأملت في هذا السؤال')}</span>
            ) : (
              <button type="button" className="btn btn--ghost" onClick={() => actions.reflect(slug)}>
                {t('تأمّلتُ في ذلك')}
              </button>
            )}
          </section>

          <section hidden={step !== LAST} className="lesson-section lesson-end">
            {allSolved && (
              <MunirSays pose="happy" size={120} say={[cheer]}>
                {cheer}
              </MunirSays>
            )}
            <h2>{following ? t('ماذا نكتشف بعد ذلك؟') : t('أنهيت الرحلة الكاملة! أحسنت يا بطل.')}</h2>
            {following && (
              <Link className="btn btn--primary btn--start" to={`/q/${following.slug}${tour ? '?tour=all' : ''}`}>
                <span aria-hidden="true" className="btn__play" />
                {following.title}
              </Link>
            )}
            {!tour && related.length > 0 && (
              <details className="more">
                <summary>{t('أسئلة أخرى')}</summary>
                <div className="related">
                  {related.map((r) => (
                    <QuestionCard key={r.slug} q={r} />
                  ))}
                </div>
              </details>
            )}
          </section>
        </div>

        <div className="step-nav">
          {step > 0 && <button type="button" className="btn btn--ghost" onClick={() => go(step - 1)}>{t('السابق')}</button>}
          {step < LAST ? (
            <button type="button" className="btn btn--primary btn--lg" onClick={() => go(step + 1)}>{t('التالي')}</button>
          ) : (
            <Link to="/" className="btn btn--ghost">{t('العودة إلى الرئيسية')}</Link>
          )}
        </div>
        <p className="quiet-link"><Link to={`/parents/${slug}`}>{t('دليل الوالدين لهذا السؤال')}</Link></p>
      </div>
    </div>
  );
}
