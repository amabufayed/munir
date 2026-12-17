import { Link, useParams } from 'react-router-dom';
import CategoryArt from '../components/CategoryArt';
import Munir from '../components/Munir';
import { QuestionCard, usePageMeta } from '../components/ui';
import { categoryBySlug, isCategorySlug } from '../content/categories';
import { questionsByCategory } from '../content';
import { NotFound } from './Static';

const poseFor = { allah: 'think', creation: 'magnify', prophets: 'point', 'life-death': 'reflect', 'good-evil': 'listen', qadar: 'think', worship: 'happy', unseen: 'discover' } as const;

export default function CategoryPage() {
  const { slug = '' } = useParams();
  const cat = isCategorySlug(slug) ? categoryBySlug(slug) : undefined;
  usePageMeta(cat?.title ?? 'غير موجود', cat?.description);
  if (!cat) return <NotFound />;
  const list = questionsByCategory(cat.slug);
  return (
    <div className="page">
      <div className="container">
        <nav className="crumbs" aria-label="مسار التنقل">
          <Link to="/">الرئيسية</Link> › <Link to="/explore">الأسئلة</Link> › {cat.title}
        </nav>
        <div className="cat-card" style={{ ['--cat' as string]: cat.color, flexDirection: 'row', alignItems: 'center', marginBottom: '1.5rem', cursor: 'default' }}>
          <CategoryArt slug={cat.slug} className="cat-card__art" />
          <div className="cat-card__body" style={{ flex: 1 }}>
            <h1 style={{ margin: 0 }}>{cat.title}</h1>
            <p style={{ margin: 0 }}>{cat.description}</p>
          </div>
          <div style={{ padding: '0 1rem' }}>
            <Munir pose={poseFor[cat.slug]} size={110} />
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
