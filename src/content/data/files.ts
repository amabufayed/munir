// يقرأ ملفات JSON للأسئلة (العربية) وطبقة الترجمة الإنجليزية.
// في Vite (المتصفح والبناء) تُحلّ بـ import.meta.glob؛ وفي Node (سكربتات الفحص والبناء) تُقرأ من القرص.
import { lang } from '../../lib/i18n';
import { readStoredContent } from '../../lib/storedContent';

type Files = Record<string, unknown>;

function fromDisk(dir: string): Files {
  const proc = (globalThis as { process?: { getBuiltinModule?: (n: string) => any } }).process;
  const fs = proc?.getBuiltinModule?.('node:fs');
  const out: Files = {};
  const base = new URL(dir, import.meta.url);
  for (const f of fs.readdirSync(base) as string[]) {
    if (f.endsWith('.json')) out[f.slice(0, -5)] = JSON.parse(fs.readFileSync(new URL(f, base), 'utf8'));
  }
  return out;
}

function fromGlob(mods: Record<string, unknown>): Files {
  const out: Files = {};
  for (const [p, v] of Object.entries(mods)) out[p.split('/').pop()!.replace(/\.json$/, '')] = v;
  return out;
}

const enFiles: Files = {};

/** الترجمة الإنجليزية تُحمَّل عند الحاجة فقط (لا تثقل الصفحات العربية). يستدعيها main.tsx قبل تحميل التطبيق.
 *  لا نستعمل await في أعلى الملف: محرّكات WebView الأقدم من 89 لا تفهمه فتظهر شاشة فارغة. */
export async function loadEnglish(): Promise<void> {
  const mods = import.meta.glob('../en/q/*.json', { import: 'default' });
  await Promise.all(Object.entries(mods).map(async ([p, load]) => { enFiles[p.split('/').pop()!.replace(/\.json$/, '')] = await load(); }));
}

function load(): { questions: Files; en: Files } {
  try {
    return { questions: fromGlob(import.meta.glob('./questions/*.json', { eager: true, import: 'default' })), en: enFiles };
  } catch {
    return { questions: fromDisk('./questions/'), en: fromDisk('../en/q/') };
  }
}

const bundled = load();
// في تطبيق الأندرويد: إن كان قد نزّل محتوى أحدث من الموقع يُستعمل بدل المضمَّن
const stored = readStoredContent();
export const files: { questions: Files; en: Files } = stored ? { questions: stored.questions, en: lang === 'en' ? stored.en : {} } : bundled;
