import type { AgeGroup, Category, CategorySlug, ReviewStatus } from './types';

export const categories: Category[] = [
  {
    slug: 'allah',
    title: 'الله والإيمان',
    short: 'من هو ربنا؟ وكيف نعرفه؟',
    description: 'أسئلة عن الله سبحانه: كيف نعرفه، ولماذا لا نراه، وهل يسمعنا ويحبنا.',
    color: '#368F89',
  },
  {
    slug: 'creation',
    title: 'الخلق والكون',
    short: 'النجوم والكواكب وكل ما حولنا',
    description: 'رحلة بين النجوم والبذور والجبال لنكتشف بداية الكون وآيات الله فيه.',
    color: '#19324D',
  },
  {
    slug: 'prophets',
    title: 'الأنبياء والوحي',
    short: 'رسائل الله إلى الناس',
    description: 'لماذا أرسل الله الأنبياء؟ ومن هو خاتمهم؟',
    color: '#C99A2E',
  },
  {
    slug: 'life-death',
    title: 'الحياة والموت',
    short: 'رحلة الإنسان من البداية إلى الجنة',
    description: 'أسئلة تحتاج قلبًا هادئًا: لماذا نموت؟ وماذا بعد الموت؟ وهل نلتقي بمن نحب؟',
    color: '#6B8F71',
  },
  {
    slug: 'good-evil',
    title: 'الخير والشر والابتلاء',
    short: 'حين يحدث ما يحزننا',
    description: 'لماذا تحدث المصائب والأمراض؟ وكيف نفهمها برحمة وطمأنينة؟',
    color: '#EF927E',
  },
  {
    slug: 'qadar',
    title: 'القدر والاختيار',
    short: 'ماذا أختار؟ وماذا كُتب؟',
    description: 'بين ما نختاره وما لا نختاره: كيف نفهم علم الله ومسؤوليتنا؟',
    color: '#7A6BB0',
  },
  {
    slug: 'worship',
    title: 'العبادة والعلاقة بالله',
    short: 'الصلاة والدعاء وقربنا من الله',
    description: 'لماذا نصلي وندعو؟ وماذا يحدث لدعائنا؟',
    color: '#2F7FA8',
  },
  {
    slug: 'unseen',
    title: 'الغيب والعالم غير المرئي',
    short: 'أشياء حقيقية لا نراها',
    description: 'ما هو الغيب؟ ومن هم الملائكة؟ نتعلم ما أخبرنا الله به دون تخيّل أو مبالغة.',
    color: '#4A5B8C',
  },
];

export const categoryBySlug = (slug: string): Category | undefined =>
  categories.find((c) => c.slug === slug);

export const isCategorySlug = (s: string): s is CategorySlug =>
  categories.some((c) => c.slug === s);

export const ageGroups: { id: AgeGroup; label: string; short: string; level: 'simple' | 'intermediate' | 'advanced'; desc: string }[] = [
  { id: '4-6', label: 'من 4 إلى 6 سنوات', short: '4–6', level: 'simple', desc: 'نكتشف ونلعب' },
  { id: '7-9', label: 'من 7 إلى 9 سنوات', short: '7–9', level: 'intermediate', desc: 'نفهم ونربط' },
  { id: '10-12', label: 'من 10 إلى 12 سنة', short: '10–12', level: 'advanced', desc: 'نفكر ونتعمق' },
  { id: '12+', label: 'أكبر من 12 سنة', short: '+12', level: 'advanced', desc: 'نتعمق ونناقش' },
];

export const reviewStatusInfo: Record<ReviewStatus, { label: string; desc: string; tone: 'draft' | 'warn' | 'ok' }> = {
  draft: { label: 'مسودة', desc: 'كُتبت ولم تُراجَع بعد.', tone: 'draft' },
  'needs-sharia-review': {
    label: 'تحتاج مراجعة شرعية',
    desc: 'المحتوى مبني على نصوص موثقة، لكنه لم يُراجَع بعد من طالب علم مختص.',
    tone: 'warn',
  },
  'needs-science-review': {
    label: 'تحتاج مراجعة علمية',
    desc: 'يتضمن معلومات علمية تحتاج مراجعة من مختص قبل النشر النهائي.',
    tone: 'warn',
  },
  'ready-after-review': { label: 'جاهزة للنشر بعد المراجعة', desc: 'راجعها مختص وأُجيزت.', tone: 'ok' },
};
