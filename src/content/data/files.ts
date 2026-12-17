// يقرأ ملفات JSON للأسئلة (العربية) وطبقة الترجمة الإنجليزية.
// في Vite (المتصفح والبناء) تُحلّ بـ import.meta.glob؛ وفي Node (سكربتات الفحص والبناء) تُقرأ من القرص.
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

function load(): { questions: Files; en: Files } {
  try {
    return {
      questions: fromGlob(import.meta.glob('./questions/*.json', { eager: true, import: 'default' })),
      en: fromGlob(import.meta.glob('../en/q/*.json', { eager: true, import: 'default' })),
    };
  } catch {
    return { questions: fromDisk('./questions/'), en: fromDisk('../en/q/') };
  }
}

export const files = load();
