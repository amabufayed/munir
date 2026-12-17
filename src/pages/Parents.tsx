import { Link, useParams } from 'react-router-dom';
import { AgeNote, OcdNote } from '../components/Notes';
import { ReviewBadge, SectionTitle, usePageMeta } from '../components/ui';
import { ageGroups, categories, reviewStatusInfo } from '../content/categories';
import { questionBySlug, questionsByCategory } from '../content';
import { NotFound } from './Static';

const kindLabel = { quran: 'قرآن', hadith: 'حديث', science: 'علمي', book: 'كتاب' } as const;

export function ParentsHome() {
  usePageMeta('دليل الوالدين', 'إجابات مقترحة لأسئلة الأطفال الإيمانية، مع الشرح التربوي والأدلة وما ينبغي تجنبه.');
  return (
    <div className="container page">
      <h1>دليل الوالدين</h1>
      <p style={{ fontSize: '1.15rem' }}>
        هنا تجدون لكل سؤال: لماذا قد يسأله الطفل، وماذا يحاول أن يفهم، والإجابة المناسبة لعمره، والشرح الأعمق، وما ينبغي تجنبه، والأدلة الشرعية.
      </p>
      <div className="cta-parents" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h2>ابدؤوا من هنا</h2>
          <p style={{ margin: 0 }}>«كيف أجيب عن أسئلة طفلي؟» دليل عام قصير يساعدكم في كل سؤال.</p>
        </div>
        <Link className="btn btn--gold" to="/parents/how-to-answer">اقرؤوا الدليل العام</Link>
      </div>
      <AgeNote />
      <SectionTitle kicker="الأسئلة">دليل كل سؤال</SectionTitle>
      {categories.map((c) => (
        <section key={c.slug} style={{ marginBottom: '1.5rem' }}>
          <h3>{c.title}</h3>
          <ul>
            {questionsByCategory(c.slug).map((q) => (
              <li key={q.slug}>
                <Link to={`/parents/${q.slug}`}>{q.title}</Link> <span className="muted">— {reviewStatusInfo[q.reviewStatus].label}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <OcdNote />
    </div>
  );
}

export function HowToAnswer() {
  usePageMeta('كيف أجيب عن أسئلة طفلي؟', 'دليل عملي للوالدين في الإجابة عن أسئلة الأطفال الإيمانية.');
  const tips: [string, string][] = [
    ['استمعوا دون استعجال', 'دعوه يكمل سؤاله، وأعيدوا صياغته: «تقصد أنك تسأل عن…؟». فالإصغاء رسالة احترام تفتح الباب لأسئلة أخرى.'],
    ['احترموا فضوله', 'السؤال دليل تفكير ونمو، وليس شكًّا. اشكروه: «سؤال جميل!» حتى لو كان غريبًا.'],
    ['لا توبخوا ولا تسخروا', 'قول «عيب تسأل هذا» يعلّم الطفل أن يكتم أسئلته أو يبحث عن إجابتها عند غيركم.'],
    ['افهموا مقصوده', 'اسألوه: «ما الذي جعلك تفكر في هذا؟» فكثيرًا ما يكون وراء السؤال خوف أو موقف أو شيء سمعه.'],
    ['أجيبوا بقدر عمره', 'الصغير يكفيه جملة أو جملتان وصورة، والأكبر يحتاج دليلًا وتفكيرًا. وفي الموقع ثلاثة مستويات لكل سؤال.'],
    ['استعملوا الأمثلة', 'الأمثلة المحسوسة (البذرة، الهواء، الدومينو) أوضح عند الطفل من التعريفات.'],
    ['لا تلقوا محاضرة', 'جواب قصير ثم اتركوا له فرصة السؤال التالي. التعلم حوار وليس خطبة.'],
    ['اعترفوا بعدم المعرفة', 'قولوا: «لا أعرف، تعال نبحث معًا». هذا ليس ضعفًا، بل قدوة في الصدق وحب المعرفة، ويعلّمه أن العلم يُطلب.'],
    ['ابحثوا معًا', 'ارجعوا إلى مصدر موثوق أو اسألوا من تثقون بعلمه، ثم عودوا إليه بالجواب. وفي هذا بناء للثقة بينكم.'],
  ];
  return (
    <div className="container page" style={{ maxWidth: 860 }}>
      <nav className="crumbs"><Link to="/parents">دليل الوالدين</Link> › كيف أجيب؟</nav>
      <h1>كيف أجيب عن أسئلة طفلي؟</h1>
      <div className="callout" style={{ marginBottom: '1.5rem' }}>
        <strong>تذكير مهم:</strong> اعتراف الوالد بأنه لا يعرف الإجابة ليس ضعفًا، بل نموذج إيجابي للصدق وحب المعرفة.
      </div>
      <ol className="guide-block" style={{ paddingInlineStart: '2.2rem' }}>
        {tips.map(([t, d]) => (
          <li key={t} style={{ marginBottom: '.8rem' }}>
            <strong>{t}.</strong> {d}
          </li>
        ))}
      </ol>
      <AgeNote />
      <div style={{ marginTop: '1rem' }}>
        <OcdNote />
      </div>
    </div>
  );
}

export function ParentGuidePage() {
  const { slug = '' } = useParams();
  const q = questionBySlug(slug);
  usePageMeta(q ? `دليل الوالدين: ${q.title}` : 'غير موجود');
  if (!q) return <NotFound />;
  const g = q.parentGuide;
  const showOcd = q.slug === 'who-created-allah' || q.slug === 'where-did-allah-come-from';
  const status = reviewStatusInfo[q.reviewStatus];
  return (
    <div className="container page">
      <nav className="crumbs"><Link to="/parents">دليل الوالدين</Link> › {q.title}</nav>
      <div className="parent-layout">
        <aside className="parent-nav" aria-label="أسئلة الدليل">
          <Link to="/parents/how-to-answer"><strong>كيف أجيب عن أسئلة طفلي؟</strong></Link>
          {categories.map((c) => (
            <div key={c.slug}>
              <h3>{c.title}</h3>
              {questionsByCategory(c.slug).map((x) => (
                <Link key={x.slug} to={`/parents/${x.slug}`} aria-current={x.slug === q.slug ? 'page' : undefined} style={x.slug === q.slug ? { background: '#f3e9d2', fontWeight: 700 } : undefined}>
                  {x.title}
                </Link>
              ))}
            </div>
          ))}
        </aside>
        <article>
          <h1>{q.title}</h1>
          <p>
            <ReviewBadge status={q.reviewStatus} withDesc />
          </p>
          <p className="muted">{status.tone !== 'ok' && 'هذا المحتوى لم يُراجَع بعد من مختص، فراجعوا الأدلة بأنفسكم أو اسألوا من تثقون بعلمه.'}</p>
          <p>
            <Link className="btn btn--primary btn--sm" to={`/q/${q.slug}`}>افتحوا رحلة الطفل لهذا السؤال</Link>
          </p>

          <div className="guide-block" id="why">
            <h3>1. لماذا قد يسأل الطفل هذا السؤال؟</h3>
            <p>{g.whyAsk}</p>
            <h3>2. ماذا يحاول أن يفهم؟</h3>
            <p>{g.whatTheyWant}</p>
          </div>

          <div className="guide-block" id="answers">
            <h3>3. الإجابة المقترحة بحسب العمر</h3>
            <div className="guide-age">
              {ageGroups.map((a) => (
                <div key={a.id}>
                  <strong>{a.label}</strong>
                  <blockquote>{g.suggestedAnswers[a.id]}</blockquote>
                </div>
              ))}
            </div>
          </div>

          <div className="guide-block" id="deeper">
            <h3>4. الشرح الأعمق للوالدين</h3>
            <p>{g.deeperExplanation}</p>
            <h3>5. أمثلة وتشبيهات</h3>
            <ul>{g.analogies.map((a) => <li key={a}>{a}</li>)}</ul>
          </div>

          <div className="guide-block" id="follow">
            <h3>6. أسئلة متابعة محتملة</h3>
            {g.followUps.map((f) => (
              <div key={f.q}>
                <strong>«{f.q}»</strong>
                <blockquote>{f.a}</blockquote>
              </div>
            ))}
          </div>

          <div className="guide-block avoid" id="avoid">
            <h3>7. عبارات وتصرفات ينبغي تجنبها</h3>
            <ul>{g.avoid.map((a) => <li key={a}>{a}</li>)}</ul>
          </div>

          <div className="guide-block" id="refs">
            <h3>8. الأدلة الشرعية والمراجع</h3>
            <ul className="ref-list">
              {q.references.map((r, i) => (
                <li key={i}>
                  <strong>[{kindLabel[r.kind]}]</strong> {r.text}
                  <br />
                  <span className="muted">{r.source}</span>
                  {r.note && <><br /><span className="muted">{r.note}</span></>}
                  {r.verify && <><br /><span className="verify">⚠ يحتاج إلى تحقق من مختص (رقم أو نص)</span></>}
                </li>
              ))}
            </ul>
            <h3>9. مصادر إضافية</h3>
            <ul>{g.extraResources.map((a) => <li key={a}>{a}</li>)}</ul>
          </div>

          {showOcd && <OcdNote />}
        </article>
      </div>
    </div>
  );
}
