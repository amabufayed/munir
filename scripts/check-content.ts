// فحص سلامة المحتوى: معرّفات فريدة، روابط أسئلة مرتبطة صحيحة، أنشطة صالحة.
import { questions, journeys } from '../src/content/index.ts';

const errors: string[] = [];
const slugs = new Set<string>();
const ids = new Set<string>();
const actIds = new Set<string>();

for (const q of questions) {
  if (slugs.has(q.slug)) errors.push(`slug مكرر: ${q.slug}`);
  if (ids.has(q.id)) errors.push(`id مكرر: ${q.id}`);
  slugs.add(q.slug);
  ids.add(q.id);
  if (!/^[a-z0-9-]+$/.test(q.slug)) errors.push(`slug غير لاتيني: ${q.slug}`);
  if (q.activities.length < 2) errors.push(`${q.slug}: أقل من نشاطين`);
  if (q.references.length < 1) errors.push(`${q.slug}: بلا مراجع`);
  for (const a of q.activities) {
    if (actIds.has(a.id)) errors.push(`معرّف نشاط مكرر: ${a.id}`);
    actIds.add(a.id);
    if ((a.type === 'mcq' || a.type === 'pickImage') && (a.answer < 0 || a.answer >= a.options.length))
      errors.push(`${a.id}: رقم الإجابة خارج الخيارات`);
    if (a.type === 'spotError' && (a.wrongIndex < 0 || a.wrongIndex >= a.sentences.length))
      errors.push(`${a.id}: رقم الجملة الخاطئة خارج النطاق`);
  }
}
for (const q of questions)
  for (const r of q.relatedQuestions) if (!slugs.has(r)) errors.push(`${q.slug}: سؤال مرتبط غير موجود: ${r}`);
for (const j of journeys) for (const s of j.slugs) if (!slugs.has(s)) errors.push(`رحلة ${j.id}: سؤال غير موجود ${s}`);

console.log(`عدد الأسئلة: ${questions.length} | الأنشطة: ${actIds.size}`);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('المحتوى سليم ✓');
