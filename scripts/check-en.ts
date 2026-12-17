// يتأكد أن كل سؤال له ترجمة إنجليزية مكتملة وبنفس البنية، وأن النص الإنجليزي لا يحتوي عربيًا.
import { readFileSync, readdirSync } from 'node:fs';
import { questionsAr } from '../src/content';

const SKIP = new Set(['keywords', 'id', 'slug', 'category', 'icon', 'kind', 'type', 'mode', 'reviewStatus', 'relatedQuestions', 'ageGroups', 'ages', 'verify']);
const AR = /[؀-ۿ]/;
const dir = 'src/content/en/q';
const have = new Set(readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)));
const errors: string[] = [];
const missing: string[] = [];

function cmp(base: unknown, over: unknown, path: string, kind?: string) {
  if (typeof base === 'string') {
    // نص الآية والحديث يبقى عربيًا ويُضاف إليه translation
    if (path.endsWith('.text') && path.includes('references')) {
      return;
    }
    if (typeof over !== 'string') return errors.push(`${path}: ناقص`);
    if (AR.test(over)) errors.push(`${path}: يحتوي عربيًا → ${over.slice(0, 40)}`);
    return;
  }
  if (Array.isArray(base)) {
    if (!Array.isArray(over)) return errors.push(`${path}: يجب أن يكون مصفوفة`);
    if (over.length !== base.length) errors.push(`${path}: الطول ${over.length} ≠ ${base.length}`);
    base.forEach((b, i) => cmp(b, over[i], `${path}[${i}]`));
    return;
  }
  if (base && typeof base === 'object') {
    const o = (over ?? {}) as Record<string, unknown>;
    for (const [k, v] of Object.entries(base)) {
      if (SKIP.has(k) || typeof v === 'number' || typeof v === 'boolean') continue;
      cmp(v, o[k], `${path}.${k}`, kind);
    }
  }
}

for (const q of questionsAr) {
  if (!have.has(q.slug)) {
    missing.push(q.slug);
    continue;
  }
  const over = JSON.parse(readFileSync(`${dir}/${q.slug}.json`, 'utf8'));
  cmp(q, over, q.slug);
  // كل مرجع قرآني/حديثي يحتاج translation، وكل مرجع علمي/كتاب يحتاج text إنجليزيًا
  q.references.forEach((r, i) => {
    const o = over.references?.[i];
    if (r.kind === 'quran' || r.kind === 'hadith') {
      if (!o?.translation) errors.push(`${q.slug}.references[${i}]: translation ناقصة`);
    } else if (!o?.text || AR.test(o.text)) errors.push(`${q.slug}.references[${i}]: text إنجليزي ناقص`);
  });
}
console.log(`مترجم: ${have.size}/${questionsAr.length}`);
if (missing.length) console.log(`بلا ترجمة بعد (${missing.length}): ${missing.join(', ')}`);
if (errors.length) {
  console.log(errors.slice(0, 60).join('\n'));
  console.log(`أخطاء: ${errors.length}`);
  process.exit(1);
}
console.log('الترجمة المتاحة سليمة ✓');
