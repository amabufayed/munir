import { useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { OcdNote } from '../components/Notes';
import { ReviewBadge, usePageMeta } from '../components/ui';
import { ageGroups, categories, reviewStatusInfo } from '../content/categories';
import { questionBySlug, questionsByCategory } from '../content';
import type { AgeGroup } from '../content/types';
import { useStore } from '../lib/storage';
import { NotFound } from './Static';
import { quote, t } from '../lib/i18n';

const kindLabel = { quran: t('قرآن'), hadith: t('حديث'), science: t('علمي'), book: t('كتاب') } as const;

/** قسم قابل للطي: يبقى الأهم مفتوحًا والباقي مطويًا حتى لا يتشتت القارئ */
function Section({ id, num, title, open = false, tone, children }: { id: string; num: number; title: string; open?: boolean; tone?: 'warn'; children: ReactNode }) {
  return (
    <details className={`pg-section ${tone === 'warn' ? 'pg-section--warn' : ''}`} id={id} open={open}>
      <summary>
        <span className="pg-num">{num}</span>
        <span className="pg-title">{title}</span>
        <span className="pg-chevron" aria-hidden="true">⌄</span>
      </summary>
      <div className="pg-body">{children}</div>
    </details>
  );
}

export default function ParentGuidePage() {
  const { slug = '' } = useParams();
  const q = questionBySlug(slug);
  const { age } = useStore();
  const [tab, setTab] = useState<AgeGroup | null>(null);
  usePageMeta(q ? `${t("دليل الوالدين")}: ${q.title}` : t('غير موجود'));
  if (!q) return <NotFound />;

  const g = q.parentGuide;
  const activeAge: AgeGroup = tab ?? age ?? '7-9';
  const showOcd = q.slug === 'who-created-allah' || q.slug === 'where-did-allah-come-from';
  const status = reviewStatusInfo[q.reviewStatus];

  const jumpTo = (id: string) => {
    const el = document.getElementById(id) as HTMLDetailsElement | null;
    if (!el) return;
    el.open = true;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="container page">
      <nav className="crumbs"><Link to="/parents">{t('دليل الوالدين')}</Link> › {q.title}</nav>
      <div className="parent-layout">
        <aside className="parent-nav" aria-label={t('أسئلة الدليل')}>
          <Link to="/parents/how-to-answer" className="parent-nav__general">{t('كيف أجيب عن أسئلة طفلي؟')}</Link>
          {categories.map((c) => {
            const list = questionsByCategory(c.slug);
            return (
              <details key={c.slug} open={list.some((x) => x.slug === q.slug)}>
                <summary>{c.title}</summary>
                {list.map((x) => (
                  <Link key={x.slug} to={`/parents/${x.slug}`} aria-current={x.slug === q.slug ? 'page' : undefined}>
                    {x.title}
                  </Link>
                ))}
              </details>
            );
          })}
        </aside>

        <article className="pg">
          <header className="pg-head">
            <h1>{q.title}</h1>
            <div className="pg-head__meta">
              <ReviewBadge status={q.reviewStatus} />
              <Link className="btn btn--primary btn--sm" to={`/q/${q.slug}`}>{t('افتحوا رحلة الطفل')}</Link>
            </div>
            {status.tone !== 'ok' && (
              <p className="muted pg-head__note">{t('لم يُراجَع هذا المحتوى بعد من مختص، فراجعوا الأدلة أو اسألوا من تثقون بعلمه.')}</p>
            )}
          </header>

          <div className="pg-jump" role="navigation" aria-label={t('أقسام الدليل')}>
            <button type="button" onClick={() => jumpTo('why')}>{t('لماذا يسأل؟')}</button>
            <button type="button" onClick={() => jumpTo('answers')}>{t('الجواب المقترح')}</button>
            <button type="button" onClick={() => jumpTo('deeper')}>{t('الشرح الأعمق')}</button>
            <button type="button" onClick={() => jumpTo('follow')}>{t('أسئلة المتابعة')}</button>
            <button type="button" onClick={() => jumpTo('avoid')}>{t('ما نتجنبه')}</button>
            <button type="button" onClick={() => jumpTo('refs')}>{t('الأدلة')}</button>
          </div>

          <Section id="why" num={1} title={t('لماذا يسأل الطفل هذا؟ وماذا يريد أن يفهم؟')} open>
            <p><strong>{t('لماذا يسأل؟')}</strong> {g.whyAsk}</p>
            <p><strong>{t('ماذا يحاول أن يفهم؟')}</strong> {g.whatTheyWant}</p>
          </Section>

          <Section id="answers" num={2} title={t('الجواب المقترح بحسب العمر')} open>
            <div className="pg-tabs" role="tablist" aria-label={t('العمر')}>
              {ageGroups.map((a) => (
                <button key={a.id} type="button" role="tab" aria-selected={activeAge === a.id} className={activeAge === a.id ? 'is-on' : ''} onClick={() => setTab(a.id)}>
                  {a.label}
                </button>
              ))}
            </div>
            <blockquote className="pg-answer" role="tabpanel">{g.suggestedAnswers[activeAge] ?? g.suggestedAnswers['10-12']}</blockquote>
          </Section>

          <Section id="deeper" num={3} title={t('الشرح الأعمق للوالدين، مع أمثلة وتشبيهات')}>
            <p>{g.deeperExplanation}</p>
            <h4>{t('أمثلة وتشبيهات تعينكم')}</h4>
            <ul>{g.analogies.map((a) => <li key={a}>{a}</li>)}</ul>
          </Section>

          <Section id="follow" num={4} title={t('أسئلة متابعة قد يسألها')}>
            {g.followUps.map((f) => (
              <div key={f.q} className="pg-follow">
                <strong>{quote(f.q)}</strong>
                <blockquote>{f.a}</blockquote>
              </div>
            ))}
          </Section>

          <Section id="avoid" num={5} title={t('عبارات وتصرفات نتجنبها')} tone="warn">
            <ul>{g.avoid.map((a) => <li key={a}>{a}</li>)}</ul>
          </Section>

          <Section id="refs" num={6} title={t('الأدلة الشرعية والمراجع')}>
            <ul className="ref-list">
              {q.references.map((r, i) => (
                <li key={i}>
                  <span className="pg-kind">{kindLabel[r.kind]}</span>{" "}
                  {r.translation ? (
                    <>
                      <span className="ref-ar" lang="ar" dir="rtl">{r.text}</span>
                      <br />
                      <span className="ref-tr">{r.translation}</span>
                    </>
                  ) : (
                    r.text
                  )}
                  <br />
                  <span className="muted">{r.source}</span>
                  {r.note && <><br /><span className="muted">{r.note}</span></>}
                  {r.verify && <><br /><span className="verify">{t('⚠ يحتاج إلى تحقق من مختص (رقم أو نص)')}</span></>}
                </li>
              ))}
            </ul>
            {g.extraResources.length > 0 && (
              <>
                <h4>{t('مصادر إضافية')}</h4>
                <ul>{g.extraResources.map((a) => <li key={a}>{a}</li>)}</ul>
              </>
            )}
          </Section>

          {showOcd && <OcdNote />}
        </article>
      </div>
    </div>
  );
}
