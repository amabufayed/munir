// مشغّل صوت مُنير: قناة واحدة، لا تشغيل تلقائي، ولا زر إلا إذا وُجد الملف فعلًا.
import { useSyncExternalStore } from 'react';
import { normalizeVoiceText, voiceKey, type VoiceLang } from './voiceKey';
import { isNative } from './native';
import { REMOTE_SITE } from '../config';

type Index = Partial<Record<VoiceLang, string[]>>;

let index: Set<string> | null = null; // "lang/key"
let remoteIndex = new Set<string>(); // أصوات أحدث من المضمَّنة في التطبيق، تُجلب من الموقع عند وجود إنترنت
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
let state = { playing: null as string | null, ready: false };
let audio: HTMLAudioElement | null = null;
let blobUrl: string | null = null;
let queueToken = 0;

const emit = () => listeners.forEach((l) => l());
const set = (p: Partial<typeof state>) => {
  state = { ...state, ...p };
  emit();
};

const base = () => import.meta.env.BASE_URL;

export function loadVoiceIndex(): Promise<void> {
  if (loading) return loading;
  loading = fetch(`${base()}audio/index.json`, { cache: 'no-cache' })
    .then((r): Promise<Index> | Index => (r.ok ? (r.json() as Promise<Index>) : {}))
    .catch((): Index => ({}))
    .then((j: Index) => {
      index = new Set();
      (['ar', 'en'] as VoiceLang[]).forEach((l) => (j[l] ?? []).forEach((k) => index!.add(`${l}/${k}`)));
      set({ ready: true });
      if (isNative && navigator.onLine) {
        fetch(`${REMOTE_SITE}audio/index.json`, { cache: 'no-cache' })
          .then((r) => (r.ok ? (r.json() as Promise<Index>) : ({} as Index)))
          .then((rj) => {
            ((['ar', 'en']) as VoiceLang[]).forEach((l) => (rj[l] ?? []).forEach((k) => remoteIndex.add(`${l}/${k}`)));
            set({ ready: true });
          })
          .catch(() => {});
      }
    });
  return loading;
}

export function hasVoice(lang: VoiceLang, text: string): boolean {
  const k = `${lang}/${voiceKey(text)}`;
  return (!!index && index.has(k)) || remoteIndex.has(k);
}

export function stopVoice() {
  queueToken++;
  if (audio) {
    audio.pause();
    audio.src = '';
    audio = null;
  }
  if (blobUrl) {
    URL.revokeObjectURL(blobUrl);
    blobUrl = null;
  }
  if (state.playing) set({ playing: null });
}

async function playOne(lang: VoiceLang, text: string, token: number): Promise<void> {
  const k = `${lang}/${voiceKey(text)}`;
  const url = index?.has(k) ? `${base()}audio/${k}.mp3` : `${REMOTE_SITE}audio/${k}.mp3`;
  // نجلب الملف كاملًا (بدل Range) ليُخزَّن في ذاكرة التطبيق فيعمل دون إنترنت لاحقًا
  const res = await fetch(url);
  if (!res.ok) throw new Error('missing');
  const blob = await res.blob();
  if (token !== queueToken) return;
  blobUrl = URL.createObjectURL(blob);
  const a = new Audio(blobUrl);
  audio = a;
  await new Promise<void>((resolve, reject) => {
    a.onended = () => resolve();
    a.onerror = () => reject(new Error('audio'));
    a.play().catch(reject);
  });
}

/** يشغّل مجموعة مقاطع متتابعة. يوقف أي صوت جارٍ قبله. id يميّز الزر الذي يتكلم الآن. */
export async function speak(id: string, lang: VoiceLang, texts: string[]) {
  stopVoice();
  const token = queueToken;
  const list = texts.map(normalizeVoiceText).filter((t) => hasVoice(lang, t));
  if (!list.length) return;
  set({ playing: id });
  try {
    for (const t of list) {
      if (token !== queueToken) return;
      await playOne(lang, t, token);
    }
  } catch {
    /* ملف مفقود أو منع المتصفح: نصمت ولا نزعج الطفل */
  } finally {
    if (token === queueToken) {
      audio = null;
      set({ playing: null });
    }
  }
}

export function useVoice() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      void loadVoiceIndex();
      return () => listeners.delete(l);
    },
    () => state,
  );
}
