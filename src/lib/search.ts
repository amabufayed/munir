import { categoryBySlug } from '../content/categories';
import type { Question } from '../content/types';
import { lang } from './i18n';

/** توحيد الكتابة العربية للبحث: حذف التشكيل والتطويل وتوحيد الهمزات والتاء المربوطة والألف المقصورة */
export function normalizeArabic(input: string): string {
  return input
    .toLowerCase()
    .replace(/[ً-ٰٟۖ-ۭ]/g, '') // التشكيل
    .replace(/ـ/g, '') // التطويل
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[؟?!.,،؛:"'«»()\-_/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// كلمات شائعة لا تفيد في التمييز بين الأسئلة
const STOP = new Set(
  ['من', 'ما', 'ماذا', 'لماذا', 'ليش', 'كيف', 'هل', 'اين', 'متي', 'في', 'علي', 'الي', 'عن', 'ان', 'او', 'و', 'لا', 'لم', 'هو', 'هي', 'نحن', 'انا', 'كل', 'اذا', 'كان', 'يا', 'ثم', 'لكن', 'شو', 'وش', 'ايش', 'هذا', 'هذه', 'التي', 'الذي'].map(
    normalizeArabic,
  ),
);

function stem(word: string): string {
  let w = word;
  // إزالة أدوات التعريف والحروف الملتصقة الشائعة
  w = w.replace(/^(وال|بال|فال|كال|لل|ال)/, '');
  if (w.length > 4) w = w.replace(/^[وفبل]/, '');
  if (w.length > 4) w = w.replace(/(ها|هم|نا|كم|ون|ين|ات|ني|ه|ي|ك)$/, '');
  return w;
}

// كلمة «الله» ترد في معظم الأسئلة، فلا تفيد في التمييز إلا إذا كانت وحدها
const ALLAH = stem(normalizeArabic('الله'));

const EN_STOP = new Set(['the', 'a', 'an', 'of', 'to', 'is', 'are', 'was', 'do', 'does', 'did', 'why', 'how', 'what', 'who', 'where', 'when', 'can', 'we', 'i', 'my', 'me', 'you', 'it', 'in', 'on', 'and', 'or', 'not', 'for', 'that', 'this', 'be', 'about', 'with', 'our', 'us', 'all']);
const stemEn = (w: string) => (/(ing|ed|es|s)$/.test(w) && w.replace(/(ing|ed|es|s)$/, '').length > 2 ? w.replace(/(ing|ed|es|s)$/, '') : w);

export function tokens(text: string): string[] {
  if (lang === 'en') {
    const en = text.toLowerCase().replace(/[^a-z0-9'\s]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !EN_STOP.has(w)).map(stemEn);
    const rest = en.filter((w) => w !== 'allah');
    return rest.length ? rest : en;
  }
  const all = normalizeArabic(text)
    .split(' ')
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map(stem)
    .filter((t) => t.length > 1);
  const rest = all.filter((t) => t !== ALLAH);
  return rest.length ? rest : all;
}

export interface SearchHit {
  question: Question;
  score: number;
}

export function searchQuestions(all: Question[], query: string): SearchHit[] {
  const q = tokens(query);
  if (q.length === 0) return [];
  const fullQ = normalizeArabic(query);
  return all
    .map((question) => {
      const titleT = tokens(question.title);
      const kwT = question.keywords.flatMap(tokens);
      const catT = tokens(categoryBySlug(question.category)?.title ?? '');
      const bodyT = tokens(question.simpleAnswer);
      let score = 0;
      for (const t of q) {
        const m = (arr: string[]) => arr.some((x) => x === t || (t.length >= 3 && (x.startsWith(t) || t.startsWith(x)) && x.length >= 3));
        if (m(titleT)) score += 6;
        if (m(kwT)) score += 4;
        if (m(catT)) score += 2;
        if (m(bodyT)) score += 1;
      }
      if (normalizeArabic(question.title).includes(fullQ)) score += 10;
      // تطبيع بطول السؤال حتى لا تفوز الأسئلة القصيرة دائمًا
      return { question, score: score / Math.sqrt(q.length) };
    })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score);
}

/** هل النتيجة قوية بما يكفي لنعتبرها «إجابة» وليس مجرد «أقرب سؤال»؟ */
export function isStrongMatch(hit: SearchHit | undefined): boolean {
  return !!hit && hit.score >= 4;
}
