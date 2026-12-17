import type { CategorySlug, Question } from './types';
import { allahQuestions } from './questions/allah';
import { creationQuestions } from './questions/creation';
import { prophetsUnseenQuestions } from './questions/prophets-unseen';
import { lifeQadarQuestions } from './questions/life-qadar';
import { goodEvilWorshipQuestions } from './questions/goodevil-worship';
import { lang, t } from '../lib/i18n';
import { applyOverlay } from './overlay';

/** المحتوى العربي الأصلي (المصدر الوحيد للحقيقة). لإضافة سؤال: أضفه في ملف التصنيف المناسب داخل content/questions. */
export const questionsAr: Question[] = [
  ...allahQuestions,
  ...creationQuestions,
  ...prophetsUnseenQuestions,
  ...lifeQadarQuestions,
  ...goodEvilWorshipQuestions,
];

/** طبقة الترجمة الإنجليزية: ملف JSON لكل سؤال باسم الـslug، يُحمَّل فقط في النسخة الإنجليزية */
const overlays: Record<string, unknown> = lang === 'en' ? ((await import('./en/load')).default as Record<string, unknown>) : {};

/** الأسئلة بلغة الصفحة الحالية */
export const questions: Question[] = lang === 'en' ? questionsAr.map((q) => applyOverlay(q, overlays[q.slug])) : questionsAr;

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
