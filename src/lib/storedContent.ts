// محتوى محدَّث نزّله التطبيق من الموقع عند الاتصال بالإنترنت. يُقرأ عند التشغيل فيحلّ محل المحتوى المضمَّن في التطبيق.
import { isNative } from './native';
import type { Category, Question } from '../content/types';

export interface ContentBundle {
  version: string;
  builtAt: number;
  questions: Record<string, Question>;
  en: Record<string, unknown>;
  categories: Category[];
  categoriesEn: Record<string, Partial<Category>>;
}

const KEY = 'munir:content:v1';

export function isValidBundle(x: any): x is ContentBundle {
  if (!x || typeof x !== 'object' || typeof x.version !== 'string' || typeof x.builtAt !== 'number') return false;
  const qs = Object.values(x.questions ?? {}) as any[];
  if (!qs.length || !qs.every((q) => q && typeof q.slug === 'string' && typeof q.id === 'string' && typeof q.title === 'string' && typeof q.category === 'string' && q.introduction && q.simpleAnswer !== undefined)) return false;
  if (!Array.isArray(x.categories) || !x.categories.length || !x.categories.every((c: any) => c && typeof c.slug === 'string' && typeof c.title === 'string')) return false;
  const slugs = new Set(x.categories.map((c: any) => c.slug));
  return qs.every((q) => slugs.has(q.category));
}

let cached: ContentBundle | null | undefined;
export function readStoredContent(): ContentBundle | null {
  if (cached !== undefined) return cached;
  cached = null;
  if (!isNative) return cached;
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (isValidBundle(j)) cached = j;
  } catch { /* ignore */ }
  return cached;
}

export const saveStoredContent = (b: ContentBundle) => localStorage.setItem(KEY, JSON.stringify(b));
export const clearStoredContent = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } };
