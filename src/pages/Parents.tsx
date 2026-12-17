import { Link } from 'react-router-dom';
import { AgeNote, OcdNote } from '../components/Notes';
import { SectionTitle, usePageMeta } from '../components/ui';
import { categories, reviewStatusInfo } from '../content/categories';
import { questionsByCategory } from '../content';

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
      <div className="cat-list">
        {categories.map((c, i) => (
          <details key={c.slug} open={i === 0}>
            <summary>{c.title} <span className="muted">({questionsByCategory(c.slug).length})</span></summary>
            <ul>
              {questionsByCategory(c.slug).map((q) => (
                <li key={q.slug}>
                  <Link to={`/parents/${q.slug}`}>{q.title}</Link> <span className="muted">— {reviewStatusInfo[q.reviewStatus].label}</span>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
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

export { default as ParentGuidePage } from './ParentGuide';
