// لوحة تحكم مُنير: تحرير الأسئلة والتصنيفات (وترجماتها الإنجليزية) من المتصفح، ثم حفظها كـ commit في المستودع،
// فيُعاد نشر الموقع تلقائيًا عبر GitHub Actions. لا خادم ولا قاعدة بيانات: الرمز يبقى في متصفحك فقط.
import { useCallback, useEffect, useMemo, useState } from 'react';
import './admin.css';
import { commitFiles, latestRun, loadContent, verify, type Conn } from './github';
import { Node, type Ctx } from './FormNode';
import { newQuestionTemplate } from './schema';
import { checkQuestions } from '../content/check';
import { checkOverlay } from '../content/overlayCheck';
import { translatableSkeleton } from '../content/skeleton';
import { journeys } from '../content';
import type { Question } from '../content/types';

const QDIR = 'src/content/data/questions/';
const EDIR = 'src/content/en/q/';
const CATS = 'src/content/data/categories.json';
const CATS_EN = 'src/content/data/categories.en.json';
const fmt = (v: unknown) => JSON.stringify(v, null, 2) + '\n';

interface Cat { slug: string; title: string; short: string; description: string; color: string }
type Files = Record<string, any>;

const KEY = 'munir-admin';
function loadSaved(): { repo: string; branch: string; token: string } {
  const raw = sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY);
  try {
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return { repo: 'amabufayed/munir', branch: 'main', token: '' };
}

export default function AdminApp() {
  useEffect(() => {
    document.title = 'لوحة التحكم | مُنير';
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex, nofollow';
    document.head.appendChild(m);
    return () => void m.remove();
  }, []);
  const [conn, setConn] = useState<Conn | null>(null);
  const [who, setWho] = useState('');
  if (!conn) return <Login onDone={(c, login) => { setConn(c); setWho(login); }} />;
  return <Dashboard conn={conn} who={who} onLogout={() => { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); setConn(null); }} />;
}

function Login({ onDone }: { onDone: (c: Conn, login: string) => void }) {
  const saved = loadSaved();
  const [repo, setRepo] = useState(saved.repo);
  const [branch, setBranch] = useState(saved.branch);
  const [token, setToken] = useState(saved.token);
  const [remember, setRemember] = useState(!!localStorage.getItem(KEY));
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    const c = { repo: repo.trim(), branch: branch.trim() || 'main', token: token.trim() };
    try {
      const v = await verify(c);
      if (!v.canPush) throw new Error('هذا الرمز لا يملك صلاحية الكتابة في المستودع (Contents: Read and write).');
      sessionStorage.removeItem(KEY);
      localStorage.removeItem(KEY);
      (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(c));
      onDone(c, v.login);
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="container adm">
      <h1>لوحة تحكم مُنير</h1>
      <p className="muted">لإدارة الأسئلة والتصنيفات. التعديلات تُحفظ في مستودع الموقع على GitHub ثم يُعاد نشر الموقع تلقائيًا خلال دقيقة أو دقيقتين.</p>
      <form className="adm-card" onSubmit={submit}>
        <label className="adm-field"><span className="adm-field__label">المستودع</span><input dir="ltr" value={repo} onChange={(e) => setRepo(e.target.value)} required /></label>
        <label className="adm-field"><span className="adm-field__label">الفرع</span><input dir="ltr" value={branch} onChange={(e) => setBranch(e.target.value)} required /></label>
        <label className="adm-field"><span className="adm-field__label">رمز الوصول (GitHub token)</span><input dir="ltr" type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)} required /></label>
        <label className="adm-check"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> تذكّرني على هذا الجهاز (لا تفعل ذلك على جهاز مشترك)</label>
        {err && <p className="adm-err" role="alert">{err}</p>}
        <button className="btn btn--primary" disabled={busy}>{busy ? 'جارٍ التحقق…' : 'دخول'}</button>
      </form>
      <details className="adm-card">
        <summary>كيف أحصل على الرمز؟ (مرة واحدة)</summary>
        <ol>
          <li>سجّل الدخول إلى GitHub، ثم افتح <b dir="ltr">Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token</b>.</li>
          <li>الاسم: <b>munir-admin</b>. مدة الانتهاء: ما تراه مناسبًا (مثلًا 90 يومًا).</li>
          <li><b>Repository access</b>: <b>Only select repositories</b> ثم اختر مستودع <b dir="ltr">munir</b> فقط.</li>
          <li><b>Permissions → Repository permissions → Contents → Read and write</b> (والباقي بلا صلاحيات). وللاطلاع على حالة النشر أضف <b>Actions → Read-only</b>.</li>
          <li>انسخ الرمز والصقه هنا. لا يُرسَل إلى أي جهة سوى <span dir="ltr">api.github.com</span>، ويُحفظ في هذا المتصفح فقط، ولا يُكتب في أي ملف من الموقع.</li>
          <li>لإلغاء الوصول في أي وقت: احذف الرمز من صفحة GitHub نفسها.</li>
        </ol>
        <p className="muted">أي شخص لا يملك رمزًا بصلاحية الكتابة لا يستطيع تغيير شيء، حتى لو فتح هذه الصفحة.</p>
      </details>
    </div>
  );
}

function Dashboard({ conn, who, onLogout }: { conn: Conn; who: string; onLogout: () => void }) {
  const [files, setFiles] = useState<Files | null>(null);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState<'q' | 'c'>('q');
  const [editing, setEditing] = useState<{ slug: string | null; category?: string } | null>(null);
  const [notice, setNotice] = useState('');
  const reload = useCallback(async () => {
    setErr('');
    try {
      setFiles(await loadContent(conn));
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [conn]);
  useEffect(() => { void reload(); }, [reload]);

  const questions: Question[] = useMemo(
    () => Object.entries(files ?? {}).filter(([p]) => p.startsWith(QDIR)).map(([, v]) => v as Question).sort((a, b) => (Number(a.id.replace(/\D/g, '')) || 0) - (Number(b.id.replace(/\D/g, '')) || 0)),
    [files],
  );
  const cats: Cat[] = files?.[CATS] ?? [];
  const catsEn: Record<string, Partial<Cat>> = files?.[CATS_EN] ?? {};

  const commit = async (changes: { path: string; content: string | null }[], message: string) => {
    await commitFiles(conn, changes, message);
    setFiles((f) => {
      const n = { ...(f ?? {}) };
      for (const c of changes) {
        if (c.content === null) delete n[c.path];
        else n[c.path] = JSON.parse(c.content);
      }
      return n;
    });
    setNotice('تم الحفظ ✓ — الموقع يُنشر الآن، وتظهر التعديلات خلال دقيقة أو دقيقتين.');
  };

  if (err) return <div className="container adm"><p className="adm-err">{err}</p><button className="btn" onClick={reload}>إعادة المحاولة</button> <button className="btn btn--ghost" onClick={onLogout}>خروج</button></div>;
  if (!files) return <div className="container adm"><p>جارٍ تحميل المحتوى من GitHub…</p></div>;

  return (
    <div className="container adm">
      <div className="adm-top">
        <h1>لوحة تحكم مُنير</h1>
        <span className="muted" dir="ltr">{who} @ {conn.repo}</span>
        <button className="btn btn--ghost btn--sm" onClick={reload}>↻ تحديث</button>
        <button className="btn btn--ghost btn--sm" onClick={onLogout}>خروج</button>
      </div>
      <Deploy conn={conn} />
      {notice && <p className="adm-ok" role="status">{notice}</p>}
      {editing ? (
        <QuestionEditor
          key={editing.slug ?? 'new'}
          conn={conn}
          slug={editing.slug}
          initialCategory={editing.category ?? cats[0]?.slug ?? ''}
          questions={questions}
          files={files}
          cats={cats}
          commit={commit}
          onClose={() => setEditing(null)}
        />
      ) : (
        <>
          <div className="adm-tabs" role="tablist">
            <button role="tab" aria-selected={tab === 'q'} className={tab === 'q' ? 'is-on' : ''} onClick={() => setTab('q')}>الأسئلة ({questions.length})</button>
            <button role="tab" aria-selected={tab === 'c'} className={tab === 'c' ? 'is-on' : ''} onClick={() => setTab('c')}>التصنيفات ({cats.length})</button>
          </div>
          {tab === 'q' ? (
            <QuestionList questions={questions} cats={cats} hasEn={(s) => !!files[EDIR + s + '.json']} onEdit={(slug) => setEditing({ slug })} onNew={(category) => setEditing({ slug: null, category })} />
          ) : (
            <Categories cats={cats} catsEn={catsEn} questions={questions} commit={commit} />
          )}
        </>
      )}
    </div>
  );
}

function Deploy({ conn }: { conn: Conn }) {
  const [run, setRun] = useState<Awaited<ReturnType<typeof latestRun>>>(null);
  const [fail, setFail] = useState(false);
  useEffect(() => {
    let stop = false;
    const tick = async () => {
      try {
        const r = await latestRun(conn);
        if (!stop) { setRun(r); setFail(false); }
      } catch {
        if (!stop) setFail(true);
      }
    };
    void tick();
    const id = setInterval(tick, 10000);
    return () => { stop = true; clearInterval(id); };
  }, [conn]);
  if (fail) return <p className="muted">حالة النشر غير متاحة (أضف صلاحية Actions: Read-only للرمز لعرضها).</p>;
  if (!run) return null;
  const txt = run.status !== 'completed' ? 'جارٍ النشر…' : run.conclusion === 'success' ? 'آخر نشر ناجح ✓' : `فشل النشر (${run.conclusion}) — راجع السجل`;
  return <p className={`adm-deploy ${run.conclusion === 'failure' ? 'is-bad' : ''}`}>{txt} <a href={run.url} target="_blank" rel="noreferrer">التفاصيل</a></p>;
}

function QuestionList({ questions, cats, hasEn, onEdit, onNew }: { questions: Question[]; cats: Cat[]; hasEn: (s: string) => boolean; onEdit: (s: string) => void; onNew: (c: string) => void }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const list = questions.filter((x) => (!cat || x.category === cat) && (!q || x.title.includes(q) || x.slug.includes(q)));
  return (
    <div>
      <div className="adm-bar">
        <input placeholder="بحث بالعنوان أو الرابط" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">كل التصنيفات</option>
          {cats.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
        </select>
        <button className="btn btn--primary btn--sm" onClick={() => onNew(cat || cats[0]?.slug)}>+ سؤال جديد</button>
      </div>
      <table className="adm-table">
        <thead><tr><th>#</th><th>السؤال</th><th>التصنيف</th><th>المراجعة</th><th>EN</th><th></th></tr></thead>
        <tbody>
          {list.map((x) => (
            <tr key={x.slug}>
              <td>{x.id}</td>
              <td>{x.title}<br /><span className="muted" dir="ltr">{x.slug}</span></td>
              <td>{cats.find((c) => c.slug === x.category)?.title ?? x.category}</td>
              <td>{x.reviewStatus}</td>
              <td>{hasEn(x.slug) ? '✓' : '—'}</td>
              <td><button className="btn btn--sm" onClick={() => onEdit(x.slug)}>تحرير</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function QuestionEditor({ slug, initialCategory, questions, files, cats, commit, onClose }: {
  conn: Conn; slug: string | null; initialCategory: string; questions: Question[]; files: Files; cats: Cat[];
  commit: (c: { path: string; content: string | null }[], m: string) => Promise<void>; onClose: () => void;
}) {
  const isNew = slug === null;
  const nextId = useMemo(() => 'q' + String(Math.max(0, ...questions.map((q) => Number(q.id.replace(/\D/g, '')) || 0)) + 1).padStart(2, '0'), [questions]);
  const [ar, setAr] = useState<any>(() => (isNew ? newQuestionTemplate(nextId, 'new-question', initialCategory) : structuredClone(files[QDIR + slug + '.json'])));
  const [en, setEn] = useState<any>(() => (slug && files[EDIR + slug + '.json'] ? structuredClone(files[EDIR + slug + '.json']) : null));
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [raw, setRaw] = useState(false);
  const [rawText, setRawText] = useState('');
  const [rawErr, setRawErr] = useState('');
  const [errs, setErrs] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const ctx: Ctx = { categories: cats, slugs: questions.map((q) => q.slug).filter((s) => s !== ar.slug), fixedLength: lang === 'en', lockIds: !isNew };
  const cur = lang === 'ar' ? ar : en;
  const setCur = (v: any) => { setDirty(true); (lang === 'ar' ? setAr : setEn)(v); };

  const openRaw = () => { setRawText(JSON.stringify(cur, null, 2)); setRawErr(''); setRaw(true); };
  const applyRaw = () => {
    try { setCur(JSON.parse(rawText)); setRaw(false); } catch (e) { setRawErr('JSON غير صالح: ' + (e as Error).message); }
  };

  const save = async () => {
    const problems: string[] = [];
    const slugVal: string = ar.slug;
    if (isNew && questions.some((q) => q.slug === slugVal)) problems.push(`الرابط ${slugVal} مستعمل`);
    if (isNew && slugVal === 'new-question') problems.push('غيّر الرابط (slug) إلى اسم لاتيني قصير للسؤال، مثل: why-do-we-sleep');
    const all = isNew ? [...questions, ar] : questions.map((q) => (q.slug === slugVal ? ar : q));
    problems.push(...checkQuestions(all as Question[], journeys, cats.map((c) => c.slug)));
    if (en) problems.push(...checkOverlay(slugVal, ar, en));
    setErrs(problems);
    if (problems.length) return;
    setBusy(true);
    try {
      const changes = [{ path: QDIR + slugVal + '.json', content: fmt(ar) }, ...(en ? [{ path: EDIR + slugVal + '.json', content: fmt(en) }] : [])];
      await commit(changes, `محتوى: ${isNew ? 'إضافة' : 'تعديل'} «${ar.title}»`);
      setDirty(false);
      onClose();
    } catch (e) {
      setErrs([(e as Error).message]);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    const usedBy = questions.filter((q) => q.relatedQuestions.includes(ar.slug)).map((q) => q.slug);
    const inJourney = journeys.filter((j) => j.slugs.includes(ar.slug)).map((j) => j.id);
    if (usedBy.length || inJourney.length) return setErrs([`لا يمكن الحذف: السؤال مرتبط من أسئلة (${usedBy.join('، ') || '—'}) أو رحلات (${inJourney.join('، ') || '—'}). أزل الارتباط أولًا.`]);
    if (!confirm(`حذف «${ar.title}» نهائيًا من الموقع؟ (يبقى في سجل GitHub ويمكن استرجاعه)`)) return;
    setBusy(true);
    try {
      await commit([{ path: QDIR + ar.slug + '.json', content: null }, ...(en ? [{ path: EDIR + ar.slug + '.json', content: null }] : [])], `محتوى: حذف «${ar.title}»`);
      onClose();
    } catch (e) {
      setErrs([(e as Error).message]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-editor">
      <div className="adm-bar">
        <button className="btn btn--ghost btn--sm" onClick={() => (!dirty || confirm('تخلّى عن التعديلات غير المحفوظة؟')) && onClose()}>← رجوع</button>
        <strong>{isNew ? 'سؤال جديد' : ar.title}</strong>
        <span className="adm-spacer" />
        {!isNew && <button className="btn btn--ghost btn--sm adm-danger" disabled={busy} onClick={remove}>حذف</button>}
        <button className="btn btn--primary" disabled={busy} onClick={save}>{busy ? 'جارٍ الحفظ…' : 'حفظ ونشر'}</button>
      </div>
      {errs.length > 0 && (
        <div className="adm-err" role="alert">
          <b>لم يُحفظ. أصلح التالي:</b>
          <ul>{errs.slice(0, 15).map((e, i) => <li key={i}>{e}</li>)}</ul>
        </div>
      )}
      <div className="adm-tabs">
        <button className={lang === 'ar' ? 'is-on' : ''} onClick={() => { setLang('ar'); setRaw(false); }}>العربية</button>
        <button className={lang === 'en' ? 'is-on' : ''} onClick={() => { setLang('en'); setRaw(false); }}>English {en ? '✓' : '—'}</button>
        <span className="adm-spacer" />
        {cur && (raw ? <button className="btn btn--ghost btn--sm" onClick={applyRaw}>تطبيق JSON</button> : <button className="btn btn--ghost btn--sm" onClick={openRaw}>عرض JSON</button>)}
        {raw && <button className="btn btn--ghost btn--sm" onClick={() => setRaw(false)}>إلغاء</button>}
      </div>
      {lang === 'en' && !en && (
        <div className="adm-card">
          <p>لا توجد ترجمة إنجليزية لهذا السؤال بعد، فيُعرض بالعربية في النسخة الإنجليزية. ابدأ بنسخة جاهزة من الهيكل (نصوصها عربية، استبدلها كلها بالإنجليزية؛ ولا يُحفظ حتى لا يبقى فيها عربي).</p>
          <p className="muted">في المراجع القرآنية والحديثية أضف حقل <b>translation</b> (المعنى بالإنجليزية) وتبقى الآية بالعربية كما هي.</p>
          <button className="btn" onClick={() => { const sk: any = translatableSkeleton(ar); (sk.references ?? []).forEach((r: any, i: number) => { const k = ar.references[i].kind; if (k === 'quran' || k === 'hadith') { delete r.text; r.translation = ''; } }); setEn(sk); setDirty(true); }}>بدء الترجمة من الهيكل</button>
        </div>
      )}
      {cur && (raw ? (
        <div>
          {rawErr && <p className="adm-err">{rawErr}</p>}
          <textarea className="adm-raw" dir="ltr" value={rawText} onChange={(e) => setRawText(e.target.value)} spellCheck={false} />
        </div>
      ) : (
        <Node k="" value={cur} onChange={setCur} ctx={ctx} path="" />
      ))}
      {lang === 'en' && en && <p><button className="btn btn--ghost btn--sm adm-danger" onClick={() => confirm('حذف الترجمة الإنجليزية لهذا السؤال؟ (يُعرض بالعربية حتى تُترجم)') && (setEn(null), setDirty(true))}>حذف الترجمة</button></p>}
    </div>
  );
}

function Categories({ cats, catsEn, questions, commit }: { cats: Cat[]; catsEn: Record<string, Partial<Cat>>; questions: Question[]; commit: (c: { path: string; content: string | null }[], m: string) => Promise<void> }) {
  const [list, setList] = useState<Cat[]>(() => structuredClone(cats));
  const [en, setEn] = useState<Record<string, Partial<Cat>>>(() => structuredClone(catsEn));
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const upd = (i: number, patch: Partial<Cat>) => setList(list.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const updEn = (slug: string, patch: Partial<Cat>) => setEn({ ...en, [slug]: { ...en[slug], ...patch } });
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const n = [...list];
    [n[i], n[j]] = [n[j], n[i]];
    setList(n);
  };
  const add = () => {
    const s = (prompt('رابط التصنيف (slug): حروف لاتينية صغيرة وأرقام وشرطات، مثل: manners') ?? '').trim();
    if (!s) return;
    if (!/^[a-z0-9-]+$/.test(s) || list.some((c) => c.slug === s)) return setMsg('رابط غير صالح أو مستعمل.');
    setList([...list, { slug: s, title: 'تصنيف جديد', short: 'وصف قصير', description: 'وصف أطول للتصنيف.', color: '#368F89' }]);
    setEn({ ...en, [s]: { title: 'New category', short: 'Short description', description: 'A longer description of the category.' } });
  };
  const del = (i: number) => {
    const c = list[i];
    if (questions.some((q) => q.category === c.slug)) return setMsg('لا يمكن حذف تصنيف فيه أسئلة. انقل أسئلته أولًا.');
    if (confirm(`حذف تصنيف «${c.title}»؟`)) setList(list.filter((_, j) => j !== i));
  };
  const save = async () => {
    const bad = list.filter((c) => !c.title.trim() || !c.short.trim() || !c.description.trim());
    if (bad.length) return setMsg('املأ العنوان والوصف لكل تصنيف.');
    const enOut: Record<string, Partial<Cat>> = {};
    for (const c of list) {
      const e = en[c.slug] ?? {};
      if (!e.title?.trim() || !e.short?.trim() || !e.description?.trim() || /[؀-ۿ]/.test(`${e.title}${e.short}${e.description}`)) return setMsg(`أكمل الترجمة الإنجليزية (بلا عربي) للتصنيف «${c.title}».`);
      enOut[c.slug] = { title: e.title, short: e.short, description: e.description };
    }
    setBusy(true);
    setMsg('');
    try {
      await commit([{ path: CATS, content: fmt(list) }, { path: CATS_EN, content: fmt(enOut) }], 'محتوى: تحديث التصنيفات');
      setMsg('تم الحفظ ✓');
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <div className="adm-bar">
        <button className="btn btn--sm" onClick={add}>+ تصنيف جديد</button>
        <span className="adm-spacer" />
        <button className="btn btn--primary" disabled={busy} onClick={save}>{busy ? 'جارٍ الحفظ…' : 'حفظ ونشر'}</button>
      </div>
      {msg && <p className={msg.includes('✓') ? 'adm-ok' : 'adm-err'} role="status">{msg}</p>}
      {list.map((c, i) => (
        <details key={c.slug} className="adm-item adm-card" open={false}>
          <summary><span style={{ color: c.color }}>●</span> {c.title} <span className="muted" dir="ltr">({c.slug}, {questions.filter((q) => q.category === c.slug).length} أسئلة)</span>
            <span className="adm-tools">
              <button type="button" className="adm-mini" onClick={() => move(i, -1)}>↑</button>
              <button type="button" className="adm-mini" onClick={() => move(i, 1)}>↓</button>
              <button type="button" className="adm-mini adm-mini--del" onClick={() => del(i)}>✕</button>
            </span>
          </summary>
          <label className="adm-field"><span className="adm-field__label">العنوان</span><input value={c.title} onChange={(e) => upd(i, { title: e.target.value })} /></label>
          <label className="adm-field"><span className="adm-field__label">وصف قصير</span><input value={c.short} onChange={(e) => upd(i, { short: e.target.value })} /></label>
          <label className="adm-field"><span className="adm-field__label">الوصف</span><textarea rows={2} value={c.description} onChange={(e) => upd(i, { description: e.target.value })} /></label>
          <label className="adm-field"><span className="adm-field__label">اللون</span><input type="color" value={c.color} onChange={(e) => upd(i, { color: e.target.value })} /></label>
          <h4>English</h4>
          <label className="adm-field"><span className="adm-field__label">Title</span><input dir="ltr" value={en[c.slug]?.title ?? ''} onChange={(e) => updEn(c.slug, { title: e.target.value })} /></label>
          <label className="adm-field"><span className="adm-field__label">Short</span><input dir="ltr" value={en[c.slug]?.short ?? ''} onChange={(e) => updEn(c.slug, { short: e.target.value })} /></label>
          <label className="adm-field"><span className="adm-field__label">Description</span><textarea dir="ltr" rows={2} value={en[c.slug]?.description ?? ''} onChange={(e) => updEn(c.slug, { description: e.target.value })} /></label>
        </details>
      ))}
      <p className="muted">ملاحظة: التصنيف الجديد يظهر برسم عام هادئ. الرسوم الخاصة بكل تصنيف تُضاف من الكود.</p>
    </div>
  );
}
