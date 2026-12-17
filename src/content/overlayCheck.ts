// يتحقق أن ترجمة سؤال (طبقة JSON) مكتملة وبنفس بنية الأصل العربي. مشترك بين سكربت الفحص ولوحة التحكم.
const SKIP = new Set(['keywords', 'id', 'slug', 'category', 'icon', 'kind', 'type', 'mode', 'reviewStatus', 'relatedQuestions', 'ageGroups', 'ages', 'verify']);
const AR = /[؀-ۿ]/;

/* eslint-disable @typescript-eslint/no-explicit-any */
export function checkOverlay(slug: string, base: any, over: any): string[] {
  const errors: string[] = [];
  const cmp = (b: unknown, o: unknown, path: string) => {
    if (typeof b === 'string') {
      if (path.endsWith('.text') && path.includes('references')) return; // نص الآية والحديث يبقى عربيًا
      if (typeof o !== 'string') return void errors.push(`${path}: ناقص`);
      if (AR.test(o)) errors.push(`${path}: يحتوي عربيًا → ${o.slice(0, 40)}`);
      return;
    }
    if (Array.isArray(b)) {
      if (!Array.isArray(o)) return void errors.push(`${path}: يجب أن يكون مصفوفة`);
      if (o.length !== b.length) errors.push(`${path}: الطول ${o.length} ≠ ${b.length}`);
      b.forEach((x, i) => cmp(x, o[i], `${path}[${i}]`));
      return;
    }
    if (b && typeof b === 'object') {
      const oo = (o ?? {}) as Record<string, unknown>;
      for (const [k, v] of Object.entries(b)) {
        if (SKIP.has(k) || typeof v === 'number' || typeof v === 'boolean') continue;
        cmp(v, oo[k], `${path}.${k}`);
      }
    }
  };
  cmp(base, over, slug);
  if (typeof over?.title === 'string' && !Array.isArray(over?.keywords)) errors.push(`${slug}.keywords: ناقصة`);
  (base.references ?? []).forEach((r: any, i: number) => {
    const o = over?.references?.[i];
    if (r.kind === 'quran' || r.kind === 'hadith') {
      if (!o?.translation) errors.push(`${slug}.references[${i}]: translation ناقصة`);
    } else if (!o?.text || AR.test(o.text)) errors.push(`${slug}.references[${i}]: text إنجليزي ناقص`);
  });
  return errors;
}
