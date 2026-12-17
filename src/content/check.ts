// فحوص سلامة المحتوى (مشتركة بين سكربت الفحص في البناء ولوحة التحكم).
import type { Question } from './types';

export function checkQuestions(questions: Question[], journeys: { id: string; slugs: string[] }[] = [], categorySlugs?: string[]): string[] {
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
    if (categorySlugs && !categorySlugs.includes(q.category)) errors.push(`${q.slug}: تصنيف غير موجود (${q.category})`);
    if (!q.title?.trim()) errors.push(`${q.slug}: بلا عنوان`);
    for (const f of ['simpleAnswer', 'intermediateAnswer', 'advancedAnswer'] as const) if (!q[f]?.trim()) errors.push(`${q.slug}: ${f} فارغة`);
    if (!Array.isArray(q.ageGroups) || q.ageGroups.length === 0) errors.push(`${q.slug}: بلا فئات عمرية`);
    if (!Array.isArray(q.keywords) || q.keywords.length === 0) errors.push(`${q.slug}: بلا كلمات بحث`);
    if (q.activities.length < 2) errors.push(`${q.slug}: أقل من نشاطين`);
    if (q.references.length < 1) errors.push(`${q.slug}: بلا مراجع`);
    for (const a of q.activities) {
      if (actIds.has(a.id)) errors.push(`معرّف نشاط مكرر: ${a.id}`);
      actIds.add(a.id);
      if ((a.type === 'mcq' || a.type === 'pickImage') && (a.answer < 0 || a.answer >= a.options.length)) errors.push(`${a.id}: رقم الإجابة خارج الخيارات`);
      if (a.type === 'spotError' && (a.wrongIndex < 0 || a.wrongIndex >= a.sentences.length)) errors.push(`${a.id}: رقم الجملة الخاطئة خارج النطاق`);
    }
  }
  for (const q of questions) for (const r of q.relatedQuestions) if (!slugs.has(r)) errors.push(`${q.slug}: سؤال مرتبط غير موجود: ${r}`);
  for (const j of journeys) for (const s of j.slugs) if (!slugs.has(s)) errors.push(`رحلة ${j.id}: سؤال غير موجود ${s}`);
  return errors;
}
