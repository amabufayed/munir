// تحديث المحتوى في تطبيق الأندرويد: يعمل دون إنترنت بالمحتوى المضمَّن، وعند الاتصال يتحقق من الموقع
// فإن وجد أسئلة جديدة أو معدّلة نزّلها وحفظها، وتظهر عند إعادة تحميل التطبيق.
import { useSyncExternalStore } from 'react';
import { REMOTE_SITE } from '../config';
import { isNative } from './native';
import { clearStoredContent, isValidBundle, readStoredContent, saveStoredContent, type ContentBundle } from './storedContent';

let ready = false;
const listeners = new Set<() => void>();
const setReady = () => { ready = true; listeners.forEach((l) => l()); };

export const useContentUpdateReady = () =>
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => ready, () => false);

const remoteBase = (): string => {
  try { return localStorage.getItem('munir:remote') || REMOTE_SITE; } catch { return REMOTE_SITE; }
};

async function getJson(url: string, ms = 12000): Promise<unknown> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { cache: 'no-store', signal: ctl.signal });
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

let checking = false;
async function check() {
  if (checking || ready || !navigator.onLine) return;
  checking = true;
  try {
    const bundled = await getJson(`${import.meta.env.BASE_URL}content.json`).catch(() => null);
    const bundledAt = isValidBundle(bundled) ? bundled.builtAt : 0;
    const stored = readStoredContent();
    // تحديث التطبيق نفسه (APK أحدث) يسبق أي محتوى قديم محفوظ
    if (stored && stored.builtAt <= bundledAt) {
      clearStoredContent();
      if (!sessionStorage.getItem('munir:content-reset')) { sessionStorage.setItem('munir:content-reset', '1'); location.reload(); return; }
    }
    const current = Math.max(bundledAt, stored && stored.builtAt > bundledAt ? stored.builtAt : 0);
    const remote = await getJson(`${remoteBase()}content.json`);
    if (!isValidBundle(remote)) return;
    if (remote.builtAt <= current) return;
    const have: ContentBundle | null = stored && stored.builtAt > bundledAt ? stored : isValidBundle(bundled) ? bundled : null;
    if (have && have.version === remote.version) return; // لا فرق في المحتوى
    saveStoredContent(remote);
    setReady();
  } catch {
    /* بلا إنترنت أو الموقع غير متاح: نكمل بالمحتوى الحالي */
  } finally {
    checking = false;
  }
}

export function startContentUpdate() {
  if (!isNative) return;
  void check();
  window.addEventListener('online', () => void check());
}
