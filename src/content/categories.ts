import type { AgeGroup, Category, CategorySlug, ReviewStatus } from './types';
import { t } from '../lib/i18n';

export const categories: Category[] = [
  {
    slug: 'allah',
    title: t('الله والإيمان'),
    short: t('من هو ربنا؟ وكيف نعرفه؟'),
    description: t('أسئلة عن الله سبحانه: كيف نعرفه، ولماذا لا نراه، وهل يسمعنا ويحبنا.'),
    color: '#368F89',
  },
  {
    slug: 'creation',
    title: t('الخلق والكون'),
    short: t('النجوم والكواكب وكل ما حولنا'),
    description: t('رحلة بين النجوم والبذور والجبال لنكتشف بداية الكون وآيات الله فيه.'),
    color: '#19324D',
  },
  {
    slug: 'prophets',
    title: t('الأنبياء والوحي'),
    short: t('رسائل الله إلى الناس'),
    description: t('لماذا أرسل الله الأنبياء؟ ومن هو خاتمهم؟'),
    color: '#C99A2E',
  },
  {
    slug: 'life-death',
    title: t('الحياة والموت'),
    short: t('رحلة الإنسان من البداية إلى الجنة'),
    description: t('أسئلة تحتاج قلبًا هادئًا: لماذا نموت؟ وماذا بعد الموت؟ وهل نلتقي بمن نحب؟'),
    color: '#6B8F71',
  },
  {
    slug: 'good-evil',
    title: t('الخير والشر والابتلاء'),
    short: t('حين يحدث ما يحزننا'),
    description: t('لماذا تحدث المصائب والأمراض؟ وكيف نفهمها برحمة وطمأنينة؟'),
    color: '#EF927E',
  },
  {
    slug: 'qadar',
    title: t('القدر والاختيار'),
    short: t('ماذا أختار؟ وماذا كُتب؟'),
    description: t('بين ما نختاره وما لا نختاره: كيف نفهم علم الله ومسؤوليتنا؟'),
    color: '#7A6BB0',
  },
  {
    slug: 'worship',
    title: t('العبادة والعلاقة بالله'),
    short: t('الصلاة والدعاء وقربنا من الله'),
    description: t('لماذا نصلي وندعو؟ وماذا يحدث لدعائنا؟'),
    color: '#2F7FA8',
  },
  {
    slug: 'unseen',
    title: t('الغيب والعالم غير المرئي'),
    short: t('أشياء حقيقية لا نراها'),
    description: t('ما هو الغيب؟ ومن هم الملائكة؟ نتعلم ما أخبرنا الله به دون تخيّل أو مبالغة.'),
    color: '#4A5B8C',
  },
];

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
