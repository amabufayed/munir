import { useSyncExternalStore } from 'react';
import type { AgeGroup } from '../content/types';

/**
 * كل بيانات الطفل محفوظة على الجهاز فقط (localStorage)، ولا تُرسل إلى أي خادم.
 * لا اسم ولا بريد ولا أي بيانات شخصية.
 */

export interface MunirState {
  version: 1;
  age: AgeGroup | null;
  completed: Record<string, number>; // slug -> وقت الإكمال
  favorites: string[];
  progress: Record<string, number>; // slug -> آخر خطوة وصلها الطفل
  lastVisited: string | null;
  activitiesSolved: Record<string, true>; // activityId
  reflections: Record<string, true>; // slug -> تأمل
  reduceMotion: boolean;
  visits: number;
  lang: 'ar' | 'en';
  voice: boolean; // تشغيل صوت مُنير تلقائيًا في الردود القصيرة
}

const KEY = 'munir:v1';

const initial: MunirState = {
  version: 1,
  age: null,
  completed: {},
  favorites: [],
  progress: {},
  lastVisited: null,
  activitiesSolved: {},
  reflections: {},
  reduceMotion: false,
  visits: 0,
  lang: 'ar',
  voice: true,
};

function load(): MunirState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...initial };
    const parsed = JSON.parse(raw) as Partial<MunirState>;
    return { ...initial, ...parsed, version: 1 };
  } catch {
    return { ...initial };
  }
}

let state: MunirState = typeof window === 'undefined' ? { ...initial } : load();
const listeners = new Set<() => void>();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* التخزين غير متاح (وضع خاص مثلًا): نكمل في الذاكرة فقط */
  }
}

function set(update: (s: MunirState) => MunirState) {
  state = update(state);
  save();
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      state = load();
      listeners.forEach((l) => l());
    }
  });
}

export function useStore(): MunirState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => initial,
  );
}

export const actions = {
  setAge: (age: AgeGroup | null) => set((s) => ({ ...s, age })),
  toggleFavorite: (slug: string) =>
    set((s) => ({
      ...s,
      favorites: s.favorites.includes(slug) ? s.favorites.filter((f) => f !== slug) : [...s.favorites, slug],
    })),
  setProgress: (slug: string, step: number) =>
    set((s) => ({
      ...s,
      lastVisited: slug,
      progress: { ...s.progress, [slug]: Math.max(step, s.progress[slug] ?? 0) },
    })),
  complete: (slug: string) =>
    set((s) => (s.completed[slug] ? s : { ...s, completed: { ...s.completed, [slug]: Date.now() } })),
  solveActivity: (id: string) =>
    set((s) => (s.activitiesSolved[id] ? s : { ...s, activitiesSolved: { ...s.activitiesSolved, [id]: true } })),
  reflect: (slug: string) => set((s) => ({ ...s, reflections: { ...s.reflections, [slug]: true } })),
  setReduceMotion: (v: boolean) => set((s) => ({ ...s, reduceMotion: v })),
  setLang: (lang: 'ar' | 'en') => set((s) => ({ ...s, lang })),
  setVoice: (voice: boolean) => set((s) => ({ ...s, voice })),
  countVisit: () => set((s) => ({ ...s, visits: s.visits + 1 })),
  clearAll: () => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* لا شيء */
    }
    state = { ...initial };
    listeners.forEach((l) => l());
  },
};

export function getState() {
  return state;
}
