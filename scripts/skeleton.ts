// يكتب هيكل الترجمة لكل سؤال في .skel/<slug>.json (لترجمة سؤال جديد). الاستخدام: npx tsx scripts/skeleton.ts [slug]
import { mkdirSync, writeFileSync } from 'node:fs';
import { questionsAr } from '../src/content';
import { translatableSkeleton } from '../src/content/skeleton';

const only = process.argv[2];
mkdirSync('.skel', { recursive: true });
for (const q of questionsAr) {
  if (only && q.slug !== only) continue;
  writeFileSync(`.skel/${q.slug}.json`, JSON.stringify(translatableSkeleton(q), null, 1));
}
console.log('done');
