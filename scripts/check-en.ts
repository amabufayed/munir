// يتأكد أن كل ترجمة إنجليزية موجودة بنفس بنية الأصل العربي، وأن النص الإنجليزي لا يحتوي عربيًا.
import { readFileSync, existsSync } from 'node:fs';
import { questionsAr } from '../src/content';
import { checkOverlay } from '../src/content/overlayCheck';

const errors: string[] = [];
const missing: string[] = [];
let have = 0;
for (const q of questionsAr) {
  const f = `src/content/en/q/${q.slug}.json`;
  if (!existsSync(f)) {
    missing.push(q.slug);
    continue;
  }
  have++;
  errors.push(...checkOverlay(q.slug, q, JSON.parse(readFileSync(f, 'utf8'))));
}
console.log(`مترجم: ${have}/${questionsAr.length}`);
if (missing.length) console.log(`بلا ترجمة بعد (${missing.length}): ${missing.join(', ')} — تُعرض بالعربية في النسخة الإنجليزية حتى تُترجم`);
if (errors.length) {
  console.log(errors.slice(0, 60).join('\n'));
  console.log(`أخطاء: ${errors.length}`);
  process.exit(1);
}
console.log('الترجمة المتاحة سليمة ✓');
