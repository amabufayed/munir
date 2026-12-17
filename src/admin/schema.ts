// قوالب وتسميات لوحة التحكم.
export const LABELS: Record<string, string> = {
  id: 'المعرّف', slug: 'الرابط (slug)', title: 'العنوان', category: 'التصنيف', ageGroups: 'الفئات العمرية', keywords: 'كلمات البحث',
  introduction: 'المقدمة', munir: 'كلام مُنير', warmUp: 'تمهيد', thinkFirst: 'فكّر أولًا', prompt: 'السؤال', options: 'الخيارات', reply: 'ردّ مُنير',
  simpleAnswer: 'الإجابة المبسطة (4–6)', intermediateAnswer: 'الإجابة المتوسطة (7–9)', advancedAnswer: 'الإجابة المتعمقة (10+)',
  visualExperience: 'التجربة البصرية', kind: 'النوع', hint: 'تلميح', cards: 'البطاقات', front: 'الوجه', back: 'الخلف', steps: 'الخطوات', label: 'النص', ending: 'الخاتمة', note: 'ملاحظة', stages: 'المراحل', text: 'النص', bins: 'السلتان', items: 'العناصر', why: 'السبب', scenarios: 'المواقف', situation: 'الموقف', choices: 'الاختيارات', result: 'النتيجة', good: 'صحيح؟', levels: 'المستويات', stations: 'المحطات', mode: 'الوضع', bin: 'رقم السلة',
  examples: 'أمثلة', icon: 'الأيقونة', activities: 'الأنشطة (اختبر فهمك)', type: 'النوع', question: 'السؤال', answer: 'رقم الإجابة الصحيحة (يبدأ من 0)', explain: 'التفسير', statement: 'العبارة', pairs: 'الأزواج', left: 'اليمين', right: 'اليسار', sentences: 'الجمل', wrongIndex: 'رقم الجملة الخاطئة (يبدأ من 0)',
  reflectionQuestion: 'سؤال التأمل', relatedQuestions: 'أسئلة مرتبطة', reviewStatus: 'حالة المراجعة',
  parentGuide: 'دليل الوالدين', whyAsk: 'لماذا يسأل؟', whatTheyWant: 'ماذا يريد أن يفهم؟', suggestedAnswers: 'الإجابات المقترحة', deeperExplanation: 'الشرح الأعمق', analogies: 'تشبيهات', followUps: 'أسئلة متابعة', q: 'السؤال', a: 'الجواب', avoid: 'ما نتجنبه', extraResources: 'مصادر إضافية',
  references: 'الأدلة والمراجع', source: 'المصدر', translation: 'المعنى بالإنجليزية', verify: 'يحتاج تحققًا', description: 'الوصف', short: 'وصف قصير', color: 'اللون',
};

export const REVIEW_OPTIONS: [string, string][] = [
  ['draft', 'مسودة'],
  ['needs-sharia-review', 'تحتاج مراجعة شرعية'],
  ['needs-science-review', 'تحتاج مراجعة علمية'],
  ['ready-after-review', 'جاهزة للنشر بعد المراجعة'],
];

export const AGE_OPTIONS = ['4-6', '7-9', '10-12', '12+'];
export const REF_KINDS = ['quran', 'hadith', 'science', 'book'];

export const ICONS = ['sun', 'moon', 'star', 'planet', 'tree', 'seed', 'sprout', 'water', 'cloud', 'rain', 'leaf', 'mountain', 'sea', 'bee', 'heart', 'book', 'house', 'eye', 'ear', 'hands', 'lamp', 'mosque', 'brick', 'wind', 'magnet', 'sound', 'shield', 'path', 'gift', 'clock', 'flower', 'bread', 'medicine', 'smile', 'door', 'key', 'pencil', 'cake', 'chair', 'family'];

export const LONG_KEYS = new Set(['simpleAnswer', 'intermediateAnswer', 'advancedAnswer', 'deeperExplanation', 'whyAsk', 'whatTheyWant', 'munir', 'warmUp', 'reply', 'a', 'explain', 'text', 'back', 'result', 'note', 'description']);

/** قالب سؤال جديد يجتاز الفحص، ليبدأ منه المحرّر */
export function newQuestionTemplate(id: string, slug: string, category: string) {
  return {
    id,
    slug,
    title: 'عنوان السؤال؟',
    category,
    ageGroups: ['4-6', '7-9', '10-12', '12+'],
    keywords: ['كلمة'],
    introduction: {
      munir: 'تعال نفكر في هذا السؤال معًا.',
      warmUp: 'تمهيد قصير يهيئ الطفل للسؤال.',
      thinkFirst: { prompt: 'ما رأيك؟', options: ['خيار أول', 'خيار ثان', 'لا أعرف'], reply: 'جميل أنك فكرت!' },
    },
    simpleAnswer: 'إجابة مبسطة بجملتين أو ثلاث.',
    intermediateAnswer: 'إجابة أوسع قليلًا مع دليل من القرآن أو السنة.',
    advancedAnswer: 'إجابة أعمق للأكبر سنًا، مع التمييز بين الحقائق والنماذج.',
    visualExperience: {
      kind: 'revealCards',
      title: 'عنوان التجربة',
      hint: 'اضغط على البطاقات لتكتشف.',
      cards: [
        { icon: 'star', front: 'الوجه الأول', back: 'ما خلفه' },
        { icon: 'heart', front: 'الوجه الثاني', back: 'ما خلفه' },
      ],
    },
    examples: [{ icon: 'lamp', title: 'مثال', text: 'مثال من حياة الطفل.' }],
    activities: [
      { id: `${id}-a1`, type: 'trueFalse', statement: 'عبارة صحيحة أو خاطئة.', answer: true, explain: 'تفسير الإجابة.' },
      { id: `${id}-a2`, type: 'mcq', question: 'سؤال اختيار؟', options: ['صحيح', 'خطأ', 'خطأ آخر'], answer: 0, explain: 'تفسير الإجابة.' },
    ],
    reflectionQuestion: 'سؤال تأمل قصير.',
    relatedQuestions: [],
    parentGuide: {
      whyAsk: 'لماذا يسأل الطفل هذا السؤال؟',
      whatTheyWant: 'ماذا يريد أن يفهم؟',
      suggestedAnswers: { '4-6': 'جواب قصير.', '7-9': 'جواب متوسط.', '10-12': 'جواب أعمق.' },
      deeperExplanation: 'شرح أعمق للوالدين.',
      analogies: [],
      followUps: [],
      avoid: ['ما ينبغي تجنبه.'],
      extraResources: [],
    },
    references: [{ kind: 'quran', text: '﴿الآية هنا﴾', source: 'سورة كذا، الآية كذا', verify: true }],
    reviewStatus: 'draft',
  };
}

/** نسخة فارغة النصوص من عنصر (لإضافة عنصر مشابه إلى قائمة) */
export function blank(v: any): any {
  if (typeof v === 'string') return '';
  if (typeof v === 'number') return 0;
  if (typeof v === 'boolean') return false;
  if (Array.isArray(v)) return v.map(blank);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'type' || k === 'kind' || k === 'icon' ? x : blank(x)]));
  return v;
}
