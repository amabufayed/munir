import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Munir from '../components/Munir';
import { AgePicker, CategoryCard, ListenButton, usePageMeta } from '../components/ui';
import { categories } from '../content/categories';
import { questionBySlug, questions } from '../content';
import { phrases, pick } from '../content/phrases';
import { isApp } from '../lib/native';
import { nextQuestion } from '../lib/next';
import { useStore } from '../lib/storage';
import { t } from '../lib/i18n';

// الرئيسية: فعل واحد واضح يفهمه الطفل وحده، ثم بطاقات العوالم المصوّرة. البحث والرحلات في صفحة الأسئلة.
export default function Home() {
  usePageMeta('', t('مُنير منصة تعليمية إسلامية تفاعلية مجانية تساعد الأطفال من 4 إلى 12 سنة على اكتشاف إجابات أسئلتهم الكبرى، وتساعد الوالدين على الحوار معهم.'));
  const state = useStore();
  const { visits, lastVisited, completed, age } = state;
  const [skipAge, setSkipAge] = useState(false);
  const greet = useMemo(() => pick(visits > 1 ? phrases.greetBack : phrases.greet), [visits]);

  const last = lastVisited ? questionBySlug(lastVisited) : undefined;
  const resume = last && !completed[last.slug] ? last : undefined;
  const target = resume ?? nextQuestion(state) ?? questions[0];
  const askAge = !age && !skipAge;

  return (
    <>
      <section className="hero">
        <div className="container hero__simple">
          <Munir pose="welcome" size={150} title={t('مُنير يرحّب بك')} />
          <p className="hero__greet">{greet}</p>
          <ListenButton text={greet} />
          {askAge ? (
            <>
              <h1>{t('كم عمرك؟')}</h1>
              <AgePicker />
              <button type="button" className="link-btn" onClick={() => setSkipAge(true)}>{t('تخطَّ')}</button>
            </>
          ) : (
            <>
              <h1>{target.title}</h1>
              <Link to={`/q/${target.slug}`} className="btn btn--primary btn--start">
                <span aria-hidden="true" className="btn__play" />
                {resume ? t('أكمل الرحلة') : t('هيا نبدأ!')}
              </Link>
            </>
          )}
        </div>
      </section>

      {!askAge && (
        <section className="section container" aria-labelledby="cats-h">
          <h2 id="cats-h">{t('اختر عالمًا لتستكشفه')}</h2>
          <div className="grid grid--cats">
            {categories.map((c) => (
              <CategoryCard key={c.slug} slug={c.slug} count={questions.filter((x) => x.category === c.slug).length} />
            ))}
          </div>
        </section>
      )}
      {!isApp && (
        <p className="quiet-link"><Link to="/parents">{t('دليل الوالدين')}</Link></p>
      )}
    </>
  );
}
