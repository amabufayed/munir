import type { AgeGroup, Category, CategorySlug, ReviewStatus } from './types';
import { lang, t } from '../lib/i18n';

import catsAr from './data/categories.json';
import catsEn from './data/categories.en.json';
import { readStoredContent } from '../lib/storedContent';

const stored = readStoredContent();

/** التصنيفات: ملف JSON تحرّره لوحة التحكم (ar) مع ترجمته (en). ترتيب الملف هو ترتيب العرض. */
export const categories: Category[] = (stored?.categories ?? (catsAr as Category[])).map((c) => {
  const e = (stored?.categoriesEn ?? (catsEn as Record<string, Partial<Category>>))[c.slug];
  return lang === 'en' && e ? { ...c, ...e } : c;
});

export const categoryBySlug = (slug: string): Category | undefined =>
  categories.find((c) => c.slug === slug);

export const isCategorySlug = (s: string): s is CategorySlug =>
  categories.some((c) => c.slug === s);

export const ageGroups: { id: AgeGroup; label: string; short: string; level: 'simple' | 'intermediate' | 'advanced'; desc: string }[] = [
  { id: '4-6', label: t('من 4 إلى 6 سنوات'), short: '4–6', level: 'simple', desc: t('نكتشف ونلعب') },
  { id: '7-9', label: t('من 7 إلى 9 سنوات'), short: '7–9', level: 'intermediate', desc: t('نفهم ونربط') },
  { id: '10-12', label: t('من 10 إلى 12 سنة'), short: '10–12', level: 'advanced', desc: t('نفكر ونتعمق') },
  { id: '12+', label: t('أكبر من 12 سنة'), short: '+12', level: 'advanced', desc: t('نتعمق ونناقش') },
];

export const reviewStatusInfo: Record<ReviewStatus, { label: string; desc: string; tone: 'draft' | 'warn' | 'ok' }> = {
  draft: { label: t('مسودة'), desc: t('كُتبت ولم تُراجَع بعد.'), tone: 'draft' },
  'needs-sharia-review': {
    label: t('تحتاج مراجعة شرعية'),
    desc: t('المحتوى مبني على نصوص موثقة، لكنه لم يُراجَع بعد من طالب علم مختص.'),
    tone: 'warn',
  },
  'needs-science-review': {
    label: t('تحتاج مراجعة علمية'),
    desc: t('يتضمن معلومات علمية تحتاج مراجعة من مختص قبل النشر النهائي.'),
    tone: 'warn',
  },
  'ready-after-review': { label: t('جاهزة للنشر بعد المراجعة'), desc: t('راجعها مختص وأُجيزت.'), tone: 'ok' },
};
