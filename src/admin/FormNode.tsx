// محرّر عام: يعرض أي بنية JSON كنموذج (نصوص، قوائم، كائنات) بلا حاجة لنموذج مخصص لكل نوع.
import type { ReactNode } from 'react';
import { AGE_OPTIONS, ICONS, LABELS, LONG_KEYS, REF_KINDS, REVIEW_OPTIONS, blank } from './schema';

export interface Ctx {
  categories: { slug: string; title: string }[];
  slugs: string[];
  /** في الترجمة الإنجليزية يجب أن تبقى أطوال القوائم كما هي */
  fixedLength: boolean;
  lockIds: boolean;
}

const label = (k: string) => LABELS[k] ?? k;

function Field({ name, children }: { name: string; children: ReactNode }) {
  return (
    <label className="adm-field">
      <span className="adm-field__label">{name}</span>
      {children}
    </label>
  );
}

function preview(v: any): string {
  if (typeof v === 'string') return v;
  if (v && typeof v === 'object') for (const x of Object.values(v)) if (typeof x === 'string' && x.trim()) return x;
  return '';
}

export function Node({ k, value, onChange, ctx, path }: { k: string; value: any; onChange: (v: any) => void; ctx: Ctx; path: string }) {
  const name = label(k);

  if (typeof value === 'string') {
    if (k === 'category')
      return (
        <Field name={name}>
          <select value={value} onChange={(e) => onChange(e.target.value)}>
            {ctx.categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.title}</option>
            ))}
          </select>
        </Field>
      );
    if (k === 'reviewStatus')
      return (
        <Field name={name}>
          <select value={value} onChange={(e) => onChange(e.target.value)}>
            {REVIEW_OPTIONS.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </Field>
      );
    if (k === 'icon')
      return (
        <Field name={name}>
          <select value={value} onChange={(e) => onChange(e.target.value)}>
            {ICONS.map((i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </Field>
      );
    if (k === 'kind' && /references\.\d+\.kind$/.test(path))
      return (
        <Field name={name}>
          <select value={value} onChange={(e) => onChange(e.target.value)}>
            {REF_KINDS.map((i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </Field>
      );
    if (k === 'kind' || k === 'type' || k === 'mode' || ((k === 'id' || k === 'slug') && ctx.lockIds))
      return (
        <Field name={name}>
          <input value={value} disabled dir="ltr" />
        </Field>
      );
    if (k === 'color')
      return (
        <Field name={name}>
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
        </Field>
      );
    if (k === 'slug' || k === 'id')
      return (
        <Field name={name}>
          <input value={value} dir="ltr" onChange={(e) => onChange(e.target.value)} />
        </Field>
      );
    const long = LONG_KEYS.has(k) || value.length > 70 || value.includes('\n');
    return (
      <Field name={name}>
        {long ? (
          <textarea value={value} rows={Math.min(14, Math.max(2, Math.ceil(value.length / 60)))} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input value={value} onChange={(e) => onChange(e.target.value)} />
        )}
      </Field>
    );
  }

  if (typeof value === 'number')
    return (
      <Field name={name}>
        <input type="number" value={value} dir="ltr" onChange={(e) => onChange(Number(e.target.value))} />
      </Field>
    );

  if (typeof value === 'boolean')
    return (
      <label className="adm-check">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} /> {name}
      </label>
    );

  if (Array.isArray(value)) {
    if (k === 'ageGroups' || k === 'relatedQuestions') {
      const opts = k === 'ageGroups' ? AGE_OPTIONS : ctx.slugs;
      return (
        <fieldset className="adm-set">
          <legend>{name}</legend>
          <div className="adm-checks">
            {opts.map((o) => (
              <label key={o} className="adm-check">
                <input type="checkbox" checked={value.includes(o)} onChange={(e) => onChange(e.target.checked ? [...value, o] : value.filter((x: string) => x !== o))} /> {o}
              </label>
            ))}
          </div>
        </fieldset>
      );
    }
    const allStrings = value.every((x) => typeof x === 'string');
    const move = (i: number, d: number) => {
      const j = i + d;
      if (j < 0 || j >= value.length) return;
      const n = [...value];
      [n[i], n[j]] = [n[j], n[i]];
      onChange(n);
    };
    const tools = (i: number) =>
      (ctx.fixedLength && k !== 'keywords') ? null : (
        <span className="adm-tools">
          <button type="button" className="adm-mini" onClick={() => move(i, -1)} aria-label="أعلى">↑</button>
          <button type="button" className="adm-mini" onClick={() => move(i, 1)} aria-label="أسفل">↓</button>
          <button type="button" className="adm-mini adm-mini--del" onClick={() => onChange(value.filter((_: unknown, x: number) => x !== i))} aria-label="حذف">✕</button>
        </span>
      );
    return (
      <fieldset className="adm-set">
        <legend>{name} <span className="muted">({value.length})</span></legend>
        {value.map((item, i) =>
          typeof item === 'string' ? (
            <div key={i} className="adm-row">
              <textarea value={item} rows={item.length > 70 ? 3 : 1} onChange={(e) => onChange(value.map((x: string, j: number) => (j === i ? e.target.value : x)))} />
              {tools(i)}
            </div>
          ) : (
            <details key={i} className="adm-item" open={value.length <= 3}>
              <summary>
                <span>{i + 1}. {preview(item).slice(0, 60) || '…'}</span>
                {tools(i)}
              </summary>
              <Node k={`${k}#`} value={item} onChange={(v) => onChange(value.map((x: unknown, j: number) => (j === i ? v : x)))} ctx={ctx} path={`${path}.${i}`} />
            </details>
          ),
        )}
        {!(ctx.fixedLength && k !== 'keywords') && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => onChange([...value, value.length ? blank(value[value.length - 1]) : ''])}>
            + إضافة {allStrings || !value.length ? 'عنصر' : 'عنصر مشابه'}
          </button>
        )}
      </fieldset>
    );
  }

  if (value && typeof value === 'object') {
    const body = Object.entries(value).map(([ck, cv]) => (
      <Node key={ck} k={ck} value={cv} onChange={(v) => onChange({ ...value, [ck]: v })} ctx={ctx} path={path ? `${path}.${ck}` : ck} />
    ));
    // عنصر داخل قائمة (k ينتهي بـ #): بلا إطار إضافي
    if (k.endsWith('#') || k === '') return <div className="adm-obj">{body}</div>;
    return (
      <fieldset className="adm-set">
        <legend>{name}</legend>
        {body}
      </fieldset>
    );
  }
  return null;
}
