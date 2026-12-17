// أنواع المحتوى التعليمي لمُنير. المحتوى منفصل تمامًا عن مكونات الواجهة.

export type AgeGroup = '4-6' | '7-9' | '10-12' | '12+';

export type CategorySlug =
  | 'allah'
  | 'creation'
  | 'prophets'
  | 'life-death'
  | 'good-evil'
  | 'qadar'
  | 'worship'
  | 'unseen';

export type ReviewStatus =
  | 'draft' // مسودة
  | 'needs-sharia-review' // تحتاج مراجعة شرعية
  | 'needs-science-review' // تحتاج مراجعة علمية
  | 'ready-after-review'; // جاهزة للنشر بعد المراجعة

export type IconName =
  | 'sun' | 'moon' | 'star' | 'planet' | 'tree' | 'seed' | 'sprout' | 'water' | 'cloud' | 'rain'
  | 'leaf' | 'mountain' | 'sea' | 'bee' | 'heart' | 'book' | 'house' | 'eye' | 'ear' | 'hands'
  | 'lamp' | 'mosque' | 'brick' | 'wind' | 'magnet' | 'sound' | 'shield' | 'path' | 'gift' | 'clock'
  | 'flower' | 'bread' | 'medicine' | 'smile' | 'door' | 'key' | 'pencil' | 'cake' | 'chair' | 'family';

export interface Reference {
  kind: 'quran' | 'hadith' | 'science' | 'book';
  /** النص المقتبس أو مضمون المعلومة */
  text: string;
  /** معنى الآية أو الحديث بالإنجليزية (النص العربي يبقى كما هو) */
  translation?: string;
  /** السورة ورقم الآية، أو مصدر الحديث، أو المرجع العلمي */
  source: string;
  /** ملاحظة على الصحة أو الدرجة أو طريقة الاستدلال */
  note?: string;
  /** يحتاج تحققًا بشريًا خاصًا (رقم حديث، صياغة، إلخ) */
  verify?: boolean;
}

// ===== الأنشطة (اختبر فهمك) =====
interface ActivityBase {
  id: string;
  /** إن وُجدت فالنشاط مقترح لهذه الأعمار، ويبقى متاحًا للجميع */
  ages?: AgeGroup[];
}
export interface McqActivity extends ActivityBase {
  type: 'mcq';
  question: string;
  options: string[];
  answer: number;
  explain: string;
}
export interface TrueFalseActivity extends ActivityBase {
  type: 'trueFalse';
  statement: string;
  answer: boolean;
  explain: string;
}
export interface MatchActivity extends ActivityBase {
  type: 'match';
  prompt: string;
  pairs: { left: string; right: string; icon?: IconName }[];
}
export interface OrderActivity extends ActivityBase {
  type: 'order';
  prompt: string;
  /** بالترتيب الصحيح */
  items: string[];
  explain: string;
}
export interface SpotErrorActivity extends ActivityBase {
  type: 'spotError';
  prompt: string;
  sentences: string[];
  wrongIndex: number;
  explain: string;
}
export interface PickImageActivity extends ActivityBase {
  type: 'pickImage';
  question: string;
  options: { icon: IconName; label: string }[];
  answer: number;
  explain: string;
}
export type Activity =
  | McqActivity
  | TrueFalseActivity
  | MatchActivity
  | OrderActivity
  | SpotErrorActivity
  | PickImageActivity;

// ===== التجارب البصرية التفاعلية =====
export type VisualExperience =
  | { kind: 'chain'; title: string; steps: { icon: IconName; label: string }[]; ending: string }
  | { kind: 'revealCards'; title: string; hint: string; cards: { icon: IconName; front: string; back: string }[] }
  | { kind: 'invisibleLab'; title: string; items: { id: 'wind' | 'sound' | 'magnet' | 'air' | 'gravity'; label: string; fact: string }[]; ending: string }
  | { kind: 'solarSystem'; title: string; ending: string }
  | { kind: 'cosmicTimeline'; title: string; stages: { label: string; text: string }[]; note: string }
  | { kind: 'growth'; title: string; mode: 'seed' | 'rain'; stages: string[]; ending: string }
  | { kind: 'dayCycle'; title: string; ending: string }
  | { kind: 'sortLab'; title: string; bins: [string, string]; items: { label: string; bin: 0 | 1; why: string }[] }
  | { kind: 'choicePath'; title: string; scenarios: { situation: string; choices: { label: string; result: string; good: boolean }[] }[]; ending: string }
  | { kind: 'buildHouse'; title: string; ending: string }
  | { kind: 'whisper'; title: string; levels: string[]; ending: string }
  | { kind: 'stations'; title: string; stations: { icon: IconName; label: string; text: string }[]; note: string };

export interface ParentGuide {
  whyAsk: string;
  whatTheyWant: string;
  /** الإجابة لمن هم فوق 12 اختيارية، وإن غابت استُعملت إجابة 10-12 */
  suggestedAnswers: Record<'4-6' | '7-9' | '10-12', string> & { '12+'?: string };
  deeperExplanation: string;
  analogies: string[];
  followUps: { q: string; a: string }[];
  avoid: string[];
  extraResources: string[];
}

export interface Question {
  id: string;
  slug: string;
  title: string;
  category: CategorySlug;
  ageGroups: AgeGroup[];
  keywords: string[];
  introduction: {
    munir: string;
    warmUp: string;
    thinkFirst: { prompt: string; options: string[]; reply: string };
  };
  simpleAnswer: string;
  intermediateAnswer: string;
  advancedAnswer: string;
  visualExperience: VisualExperience;
  examples: { icon: IconName; title: string; text: string }[];
  activities: Activity[];
  reflectionQuestion: string;
  relatedQuestions: string[];
  parentGuide: ParentGuide;
  references: Reference[];
  reviewStatus: ReviewStatus;
}

export interface Category {
  slug: CategorySlug;
  title: string;
  short: string;
  description: string;
  color: string;
}
