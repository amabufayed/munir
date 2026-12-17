import { Link, useParams } from 'react-router-dom';
import CategoryArt from '../components/CategoryArt';
import Munir from '../components/Munir';
import { QuestionCard, usePageMeta } from '../components/ui';
import { categoryBySlug, isCategorySlug } from '../content/categories';
import { questionsByCategory } from '../content';
import { NotFound } from './Static';
import { t } from '../lib/i18n';

const poseFor = { allah: 'think', creation: 'magnify', prophets: 'point', 'life-death': 'reflect', 'good-evil': 'listen', qadar: 'think', worship: 'happy', unseen: 'discover' } as const;

export default function CategoryPage() {
  const { slug = '' } = useParams();
  const cat = isCategorySlug(slug) ? categoryBySlug(slug) : undefined;
  usePageMeta(cat?.title ?? t('غير موجود'), cat?.description);
  if (!cat) return <NotFound />;
  const list = questionsByCategory(cat.slug);
  return (
    <div className="page">
      <div className="container">
        <nav className="crumbs" aria-label={t('مسار التنقل')}>
          <Link to="/">{t('الرئيسية')}</Link> › <Link to="/explore">{t('الأسئلة')}</Link> › {cat.title}
        </nav>
        <div className="cat-hero" style={{ ['--cat' as string]: cat.color }}>
          <CategoryArt slug={cat.slug} className="cat-hero__art" />
          <div className="cat-hero__body">
            <h1 style={{ margin: 0 }}>{cat.title}</h1>
            <p style={{ margin: 0 }}>{cat.description}</p>
          </div>
          <div className="cat-hero__munir">
            <Munir pose={(poseFor as Record<string, Parameters<typeof Munir>[0]['pose']>)[cat.slug] ?? 'happy'} size={110} />
          </div>
        </div>
        <div className="grid grid--qs">
          {list.map((q) => (
            <QuestionCard key={q.slug} q={q} />
          ))}
        </div>
      </div>
    </div>
  );
}
