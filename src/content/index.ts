import type { CategorySlug, Question } from './types';
import { lang, t } from '../lib/i18n';
import { applyOverlay } from './overlay';
import { files } from './data/files';

const idNum = (id: string) => Number(id.replace(/\D/g, '')) || 0;

/** المحتوى العربي الأصلي (المصدر الوحيد للحقيقة): ملف JSON لكل سؤال في content/data/questions، تحرّره لوحة التحكم. */
export const questionsAr: Question[] = (Object.values(files.questions) as Question[]).sort((a, b) => idNum(a.id) - idNum(b.id));

/** الأسئلة بلغة الصفحة الحالية. الترجمة الإنجليزية ملف JSON لكل سؤال في content/en/q (إن غاب يُعرض الأصل العربي). */
export const questions: Question[] = lang === 'en' ? questionsAr.map((q) => applyOverlay(q, files.en[q.slug])) : questionsAr;

export const questionBySlug = (slug: string): Question | undefined => questions.find((q) => q.slug === slug);

export const questionsByCategory = (slug: CategorySlug): Question[] => questions.filter((q) => q.category === slug);

/** رحلات مقترحة: تسلسلات منتقاة تبدأ من سؤال وتنتقل إلى ما يرتبط به */
export const journeys: { id: string; title: string; desc: string; slugs: string[] }[] = [
  {
    id: 'stars',
    title: t('رحلة النجوم'),
    desc: t('من بداية الكون إلى النجوم والكواكب، ثم إلى الخالق العظيم.'),
    slugs: ['where-did-universe-come-from', 'who-created-stars', 'signs-of-allah-power', 'how-do-we-know-allah-exists'],
  },
  {
    id: 'dua',
    title: t('رحلة الدعاء'),
    desc: t('هل يسمعني الله؟ ولماذا ندعو؟ وماذا يحدث لدعائي؟'),
    slugs: ['does-allah-hear-my-dua', 'why-do-we-need-dua', 'why-are-not-all-duas-answered', 'why-dont-i-see-dua-effect'],
  },
  {
    id: 'calm-heart',
    title: t('رحلة القلب المطمئن'),
    desc: t('أسئلة عن الحزن والمرض والفقد، نتأملها بهدوء ورحمة.'),
    slugs: ['is-everything-punishment', 'why-do-children-get-sick', 'why-do-we-die', 'will-we-meet-loved-ones'],
  },
];
