import { useState } from 'react';
import { Link } from 'react-router-dom';
import Munir, { munirPoseLabels, type MunirPose } from '../components/Munir';
import Icon from '../components/Icon';
import { AgeNote } from '../components/Notes';
import { AgePicker, MunirSays, QuestionCard, SectionTitle, usePageMeta } from '../components/ui';
import { reviewStatusInfo } from '../content/categories';
import { questionBySlug, questions } from '../content';
import { computeBadges } from '../lib/badges';
import { actions, useStore } from '../lib/storage';
import { t } from '../lib/i18n';

export function Method() {
  usePageMeta(t('منهجية المحتوى والمصادر'), t('كيف كُتب محتوى مُنير، وما مصادره، وما حالة مراجعته.'));
  const counts = Object.fromEntries(
    (Object.keys(reviewStatusInfo) as (keyof typeof reviewStatusInfo)[]).map((k) => [k, questions.filter((q) => q.reviewStatus === k).length]),
  );
  return (
    <div className="container page" style={{ maxWidth: 860 }}>
      <h1>{t('منهجية المحتوى والمصادر')}</h1>
      <div className="guide-block">
        <h3>{t('المصادر الشرعية')}</h3>
        <p>{t('القرآن الكريم، والأحاديث الصحيحة، وكتب التفسير والعقيدة المعتمدة، وأقوال أهل العلم الموثوقة. عند ذكر آية نذكر السورة ورقم الآية، وعند ذكر حديث نذكر مصدره. ولا نقدّم الاجتهاد على أنه إجماع.')}</p>
        <h3>{t('الضوابط العقدية')}</h3>
        <ul>
          <li>{t('لا نشبّه الله بخلقه، ولا نرسم الله ولا الأنبياء ولا الملائكة ولا الجنة.')}</li>
          <li>{t('في المسائل التي اختلفت فيها المدارس العقدية نقتصر على ألفاظ القرآن المتفق عليها.')}</li>
          <li>{t('لا نربط المصائب بالعقوبة الإلهية تلقائيًا، ولا نقول لطفل إن الله لا يحبه بسبب شيء مؤلم حدث له.')}</li>
        </ul>
        <h3>{t('المصادر العلمية')}</h3>
        <p>{t('نستعمل معلومات علمية صحيحة، ونميّز بين الحقائق والنماذج والتقديرات، ولا ننسب إلى القرآن تفاصيل نظرية علمية بعينها.')}</p>
        <h3>{t('مُنير ليس روبوت محادثة')}</h3>
        <p>{t('إجابات مُنير كلها مكتوبة ومعتمدة مسبقًا، ولا يخترع إجابات. وإذا لم نجد جوابًا لسؤال الطفل نقول ذلك بصدق ونقترح عليه سؤال والديه.')}</p>
      </div>
      <div className="guide-block">
        <h3>{t('حالة مراجعة المحتوى')}</h3>
        <p>{t('لا ندّعي أن أحدًا من أهل الاختصاص راجع المحتوى ما لم تتم مراجعة فعلية. هذه حالة الأسئلة الآن:')}</p>
        <ul>
          {(Object.keys(reviewStatusInfo) as (keyof typeof reviewStatusInfo)[]).map((k) => (
            <li key={k}>
              <strong>{reviewStatusInfo[k].label}:</strong> {t('{n} سؤالًا', { n: counts[k] })}
            </li>
          ))}
        </ul>
        <p>{t('راجعنا نحن أنفسنا المصادر مراجعة أولية، وهي ليست بديلًا عن مراجعة مختص. وكل آية أو حديث عليه علامة «يحتاج إلى تحقق» ينتظر مراجعة بشرية.')}</p>
      </div>
      <AgeNote />
      <div className="guide-block" style={{ marginTop: '1rem' }}>
        <h3>{t('الخصوصية')}</h3>
        <p>{t('لا حسابات ولا إعلانات ولا تتبع، ولا نطلب اسم الطفل أو بريده. تُحفظ بياناته (العمر والتقدم والمفضلة) على جهازه فقط، ويستطيع مسحها من صفحة «رحلتي».')}</p>
        <p className="muted">{t('الخطوط المستعملة: Baloo Bhaijaan 2 وReadex Pro (ترخيص SIL OFL، مفتوحة المصدر).')}</p>
      </div>
    </div>
  );
}

export function About() {
  usePageMeta(t('عن مُنير'), t('تعرّف إلى مُنير، صديق الأطفال في رحلة الأسئلة والاكتشاف.'));
  const poses = Object.keys(munirPoseLabels) as MunirPose[];
  return (
    <div className="container page">
      <h1>{t('عن مُنير')}</h1>
      <MunirSays pose="welcome" size={180}>
        {t('أنا مُنير! أحب الأسئلة، وأحب أن أتعلم معك. لا أعرف كل شيء، لكني أبحث معك عن الإجابة خطوة بخطوة. وأومن أن كل سؤال بداية نور!')}
      </MunirSays>
      <div className="guide-block">
        <h3>{t('رسالتنا')}</h3>
        <p>{t('أن يسأل الطفل دون خوف، ويفكر دون ارتباك، ويكتشف المعرفة، فيزداد فهمًا وإيمانًا وطمأنينة. لا نريد أن يحفظ إجابات جاهزة، بل أن يفهم المعاني.')}</p>
        <h3>{t('كيف تسير الرحلة؟')}</h3>
        <ol>
          <li>{t('الطفل يسأل.')}</li>
          <li>{t('مُنير يستمع ويفتح باب الاستكشاف.')}</li>
          <li>{t('الطفل يرى ويتفاعل ويفكر.')}</li>
          <li>{t('يختبر فهمه ويتأمل.')}</li>
          <li>{t('ثم ينتقل إلى سؤال جديد.')}</li>
        </ol>
        <p>{t('وفي الوقت نفسه يجد الوالدان إجابات موثوقة وأدوات تساعدهما على الحوار.')}</p>
      </div>
      <SectionTitle kicker={t('الشخصية')}>{t('مُنير بوضعياته المختلفة')}</SectionTitle>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(170px,1fr))' }}>
        {poses.map((p) => (
          <figure key={p} style={{ margin: 0, textAlign: 'center', background: '#fff', borderRadius: 18, padding: '.6rem', boxShadow: 'var(--shadow)' }}>
            <Munir pose={p} size={130} title={munirPoseLabels[p]} />
            <figcaption style={{ fontSize: '.85rem' }}>{munirPoseLabels[p]}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export function MyJourney() {
  usePageMeta(t('رحلتي'), t('تقدّمك وشاراتك وأسئلتك المفضلة وإعداداتك، وكلها محفوظة على جهازك فقط.'));
  const state = useStore();
  const [confirm, setConfirm] = useState(false);
  const badges = computeBadges(state, questions);
  const done = Object.keys(state.completed);
  const favs = state.favorites.map(questionBySlug).filter((q): q is NonNullable<typeof q> => !!q);
  const started = Object.keys(state.progress).filter((s) => !state.completed[s]).map(questionBySlug).filter((q): q is NonNullable<typeof q> => !!q);
  return (
    <div className="container page">
      <h1>{t('رحلتي')}</h1>
      <MunirSays pose={done.length ? 'happy' : 'welcome'} size={120}>
        {done.length ? `أكملت ${done.length} من ${questions.length} رحلة. ما أجمل فضولك!` : t('رحلتك لم تبدأ بعد. اختر سؤالًا وهيا نكتشف!')}
      </MunirSays>

      <SectionTitle kicker={t('الشارات')}>{t('شاراتي')}</SectionTitle>
      <div className="badge-grid">
        {badges.map((b) => (
          <div key={b.id} className={`badge ${b.earned ? 'is-earned' : ''}`}>
            <Icon name={b.icon} size={48} />
            <strong>{b.title}</strong>
            <span>{b.desc}</span>
          </div>
        ))}
      </div>

      {started.length > 0 && (
        <section className="section">
          <SectionTitle kicker={t('أكمل')}>{t('رحلات بدأتها')}</SectionTitle>
          <div className="grid grid--qs">{started.map((q) => <QuestionCard key={q.slug} q={q} />)}</div>
        </section>
      )}
      <section className="section">
        <SectionTitle kicker={t('المفضلة')}>{t('أسئلتي المفضلة')}</SectionTitle>
        {favs.length ? <div className="grid grid--qs">{favs.map((q) => <QuestionCard key={q.slug} q={q} />)}</div> : <p className="muted">{t('اضغط على القلب في أي سؤال لتجده هنا.')} <Link to="/explore">{t('استكشف الأسئلة')}</Link></p>}
      </section>

      <SectionTitle kicker={t('الإعدادات')}>{t('إعداداتي')}</SectionTitle>
      <div className="settings">
        <div>
          <strong>{t('عمري')}</strong>
          <AgePicker compact />
        </div>
        <label className="toggle">
          <input type="checkbox" checked={state.reduceMotion} onChange={(e) => actions.setReduceMotion(e.target.checked)} />
          {t('تقليل الحركة')}
        </label>
        <div>
          <p className="muted">{t('كل بياناتك محفوظة على هذا الجهاز فقط، ولا تُرسل إلى أي مكان.')}</p>
          {!confirm ? (
            <button type="button" className="btn danger" onClick={() => setConfirm(true)}>{t('مسح كل بياناتي')}</button>
          ) : (
            <span>
              {t('هل أنت متأكد؟ سيُمسح التقدم والمفضلة والعمر.')}{' '}
              <button type="button" className="btn danger btn--sm" onClick={() => { actions.clearAll(); setConfirm(false); }}>{t('نعم، امسح')}</button>{' '}
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirm(false)}>{t('تراجع')}</button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function NotFound() {
  usePageMeta(t('الصفحة غير موجودة'));
  return (
    <div className="container page not-found">
      <Munir pose="think" size={200} title={t('مُنير يبحث عن الصفحة')} />
      <h1>{t('ضاعت هذه الصفحة!')}</h1>
      <p>{t('بحثت عنها بعدستي المكبرة فلم أجدها. لكن هناك أسئلة كثيرة تنتظرك.')}</p>
      <p>
        <Link to="/" className="btn btn--ghost">{t('الصفحة الرئيسية')}</Link>{' '}
        <Link to="/explore" className="btn btn--primary">{t('استكشف الأسئلة')}</Link>
      </p>
    </div>
  );
}
