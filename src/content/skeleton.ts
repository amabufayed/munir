// هيكل الترجمة: النصوص القابلة للترجمة فقط من سؤال عربي (يُستعمل في لوحة التحكم وسكربت الترجمة).
const SKIP = new Set(['id', 'slug', 'category', 'icon', 'kind', 'type', 'mode', 'reviewStatus', 'relatedQuestions', 'ageGroups', 'ages', 'verify']);

export function translatableSkeleton(v: unknown): unknown {
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) {
    if (v.every((x) => typeof x === 'string')) return v;
    return v.map((x) => translatableSkeleton(x));
  }
  if (v && typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v)) {
      if (SKIP.has(k) || typeof val === 'number' || typeof val === 'boolean') continue;
      const w = translatableSkeleton(val);
      if (w !== undefined) o[k] = w;
    }
    return Object.keys(o).length ? o : undefined;
  }
  return undefined;
}
