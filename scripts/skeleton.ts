// يستخرج هيكل الترجمة (النصوص القابلة للترجمة فقط) من ملف أسئلة عربي ليُترجم في مكانه.
import { writeFileSync } from 'node:fs';
import { allahQuestions } from '../src/content/questions/allah';
import { creationQuestions } from '../src/content/questions/creation';
import { prophetsUnseenQuestions } from '../src/content/questions/prophets-unseen';
import { lifeQadarQuestions } from '../src/content/questions/life-qadar';
import { goodEvilWorshipQuestions } from '../src/content/questions/goodevil-worship';

const SKIP = new Set(['id', 'slug', 'category', 'icon', 'kind', 'type', 'mode', 'reviewStatus', 'relatedQuestions', 'ageGroups', 'ages', 'verify']);
const files: Record<string, unknown[]> = { allah: allahQuestions, creation: creationQuestions, 'prophets-unseen': prophetsUnseenQuestions, 'life-qadar': lifeQadarQuestions, 'goodevil-worship': goodEvilWorshipQuestions };

function walk(v: unknown): unknown {
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) {
    if (v.every((x) => typeof x === 'string')) return v;
    return v.map((x) => walk(x));
  }
  if (v && typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v)) {
      if (SKIP.has(k)) continue;
      if (typeof val === 'number' || typeof val === 'boolean') continue;
      const w = walk(val);
      if (w !== undefined) o[k] = w;
    }
    return Object.keys(o).length ? o : undefined;
  }
  return undefined;
}
for (const [name, list] of Object.entries(files)) {
  const out: Record<string, unknown> = {};
  for (const q of list as { slug: string }[]) out[q.slug] = walk(q);
  writeFileSync(`.skel/${name}.json`, JSON.stringify(out, null, 1));
}
console.log('done');
