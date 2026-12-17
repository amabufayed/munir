// الإنجليزية تُكتب كطبقة (overlay) تحتوي النصوص فقط، وتُدمج فوق المحتوى العربي الأصلي.
// المصفوفات تُدمج بحسب الموضع، وما لم يُترجم يبقى كما هو (والتحقق check:content يمنع ذلك).
export function applyOverlay<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base;
  if (Array.isArray(base)) {
    const o = over as unknown[];
    return base.map((b, i) => applyOverlay(b, o[i])) as unknown as T;
  }
  if (base && typeof base === 'object') {
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [k, v] of Object.entries(over as Record<string, unknown>)) out[k] = k === 'keywords' ? v : applyOverlay(out[k], v);
    return out as T;
  }
  return over as T;
}
