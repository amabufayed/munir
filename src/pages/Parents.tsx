import { Link } from 'react-router-dom';
import { AgeNote, OcdNote } from '../components/Notes';
import { DownloadApp } from '../components/DownloadApp';
import { SectionTitle, usePageMeta } from '../components/ui';
import { categories } from '../content/categories';
import { questionsByCategory } from '../content';
import { actions } from '../lib/storage';
import { lang, otherLangHref, t } from '../lib/i18n';

export function ParentsHome() {
  usePageMeta(t('دليل الوالدين'), t('إجابات مقترحة لأسئلة الأطفال الإيمانية، مع الشرح التربوي والأدلة وما ينبغي تجنبه.'));
  return (
    <div className="container page">
      <h1>{t('دليل الوالدين')}</h1>
      <p style={{ fontSize: '1.15rem' }}>
        {t('هنا تجدون لكل سؤال: لماذا قد يسأله الطفل، وماذا يحاول أن يفهم، والإجابة المناسبة لعمره، والشرح الأعمق، وما ينبغي تجنبه، والأدلة الشرعية.')}
      </p>
      <div className="cta-parents" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h2>{t('ابدؤوا من هنا')}</h2>
          <p style={{ margin: 0 }}>{t('«كيف أجيب عن أسئلة طفلي؟» دليل عام قصير يساعدكم في كل سؤال.')}</p>
        </div>
        <Link className="btn btn--gold" to="/parents/how-to-answer">{t('اقرؤوا الدليل العام')}</Link>
      </div>
      <AgeNote />
      <SectionTitle kicker={t('الأسئلة')}>{t('دليل كل سؤال')}</SectionTitle>
      <div className="cat-list">
        {categories.map((c, i) => (
          <details key={c.slug} open={i === 0}>
            <summary>{c.title} <span className="muted">({questionsByCategory(c.slug).length})</span></summary>
            <ul>
              {questionsByCategory(c.slug).map((q) => (
                <li key={q.slug}>
                  <Link to={`/parents/${q.slug}`}>{q.title}</Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
      <OcdNote />
      <DownloadApp />
      <nav className="parent-links" aria-label={t('روابط إضافية')}>
        <Link to="/my-journey">{t('رحلتي وإعداداتي')}</Link>
        <Link to="/method">{t('منهجية المحتوى والمصادر')}</Link>
        <Link to="/feedback">{t('اقتراح تعديل')}</Link>
        <Link to="/about">{t('عن مُنير')}</Link>
        <a href={otherLangHref('/parents')} lang={lang === 'en' ? 'ar' : 'en'} onClick={() => actions.setLang(lang === 'en' ? 'ar' : 'en')}>
          {lang === 'en' ? 'العربية' : 'English'}
        </a>
      </nav>
    </div>
  );
}

export function HowToAnswer() {
  usePageMeta(t('كيف أجيب عن أسئلة طفلي؟'), t('دليل عملي للوالدين في الإجابة عن أسئلة الأطفال الإيمانية.'));
  const tips: [string, string][] = [
    [t('استمعوا دون استعجال'), t('دعوه يكمل سؤاله، وأعيدوا صياغته: «تقصد أنك تسأل عن…؟». فالإصغاء رسالة احترام تفتح الباب لأسئلة أخرى.')],
    [t('احترموا فضوله'), t('السؤال دليل تفكير ونمو، وليس شكًّا. اشكروه: «سؤال جميل!» حتى لو كان غريبًا.')],
    [t('لا توبخوا ولا تسخروا'), t('قول «عيب تسأل هذا» يعلّم الطفل أن يكتم أسئلته أو يبحث عن إجابتها عند غيركم.')],
    [t('افهموا مقصوده'), t('اسألوه: «ما الذي جعلك تفكر في هذا؟» فكثيرًا ما يكون وراء السؤال خوف أو موقف أو شيء سمعه.')],
    [t('أجيبوا بقدر عمره'), t('الصغير يكفيه جملة أو جملتان وصورة، والأكبر يحتاج دليلًا وتفكيرًا. وفي الموقع ثلاثة مستويات لكل سؤال.')],
    [t('استعملوا الأمثلة'), t('الأمثلة المحسوسة (البذرة، الهواء، الدومينو) أوضح عند الطفل من التعريفات.')],
    [t('لا تلقوا محاضرة'), t('جواب قصير ثم اتركوا له فرصة السؤال التالي. التعلم حوار وليس خطبة.')],
    [t('اعترفوا بعدم المعرفة'), t('قولوا: «لا أعرف، تعال نبحث معًا». هذا ليس ضعفًا، بل قدوة في الصدق وحب المعرفة، ويعلّمه أن العلم يُطلب.')],
    [t('ابحثوا معًا'), t('ارجعوا إلى مصدر موثوق أو اسألوا من تثقون بعلمه، ثم عودوا إليه بالجواب. وفي هذا بناء للثقة بينكم.')],
  ];
  return (
    <div className="container page" style={{ maxWidth: 860 }}>
      <nav className="crumbs"><Link to="/parents">{t('دليل الوالدين')}</Link> {t('› كيف أجيب؟')}</nav>
      <h1>{t('كيف أجيب عن أسئلة طفلي؟')}</h1>
      <div className="callout" style={{ marginBottom: '1.5rem' }}>
        <strong>{t('تذكير مهم:')}</strong> {t('اعتراف الوالد بأنه لا يعرف الإجابة ليس ضعفًا، بل نموذج إيجابي للصدق وحب المعرفة.')}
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
