// عميل صغير لواجهة GitHub: قراءة المحتوى وحفظه كـ commit واحد. الرمز (token) لا يخرج من المتصفح إلى أي جهة غير api.github.com.
export interface Conn {
  token: string;
  repo: string; // owner/name
  branch: string;
}

const API = 'https://api.github.com';

async function gh(c: Conn, path: string, init: RequestInit = {}, raw = false): Promise<any> {
  const r = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${c.token}`,
      Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (!r.ok) {
    let msg = '';
    try {
      msg = (await r.json()).message ?? '';
    } catch {
      /* ignore */
    }
    throw new Error(r.status === 401 ? 'الرمز غير صالح أو منتهي.' : r.status === 403 ? `ممنوع (${msg}). تحقق من صلاحيات الرمز.` : r.status === 404 ? `غير موجود (${path}). تحقق من اسم المستودع وصلاحية الرمز.` : r.status === 422 || r.status === 409 ? `تعذّر الحفظ لأن الفرع تغيّر: حدّث الصفحة ثم أعد المحاولة. (${msg})` : `${r.status} ${msg}`);
  }
  return raw ? r.text() : r.json();
}

export async function verify(c: Conn): Promise<{ login: string; canPush: boolean }> {
  const [user, repo] = await Promise.all([gh(c, '/user'), gh(c, `/repos/${c.repo}`)]);
  return { login: user.login, canPush: !!repo.permissions?.push };
}

/** يقرأ كل ملفات JSON المطلوبة تحت مسارات معيّنة (الأسئلة والترجمات والتصنيفات) */
export async function loadContent(c: Conn) {
  const tree = await gh(c, `/repos/${c.repo}/git/trees/${encodeURIComponent(c.branch)}?recursive=1`);
  const paths: string[] = (tree.tree as { path: string; type: string }[]).filter((t) => t.type === 'blob' && /^src\/content\/(data|en)\/.*\.json$/.test(t.path)).map((t) => t.path);
  const entries = await Promise.all(
    paths.map(async (p) => [p, JSON.parse(await gh(c, `/repos/${c.repo}/contents/${p}?ref=${encodeURIComponent(c.branch)}`, {}, true))] as const),
  );
  return Object.fromEntries(entries) as Record<string, any>;
}

/** يحفظ عدة ملفات (أو يحذفها بـ content: null) في commit واحد */
export async function commitFiles(c: Conn, files: { path: string; content: string | null }[], message: string): Promise<string> {
  const ref = await gh(c, `/repos/${c.repo}/git/ref/heads/${encodeURIComponent(c.branch)}`);
  const parentSha: string = ref.object.sha;
  const parent = await gh(c, `/repos/${c.repo}/git/commits/${parentSha}`);
  const tree = await gh(c, `/repos/${c.repo}/git/trees`, {
    method: 'POST',
    body: JSON.stringify({
      base_tree: parent.tree.sha,
      tree: files.map((f) => (f.content === null ? { path: f.path, mode: '100644', type: 'blob', sha: null } : { path: f.path, mode: '100644', type: 'blob', content: f.content })),
    }),
  });
  const commit = await gh(c, `/repos/${c.repo}/git/commits`, { method: 'POST', body: JSON.stringify({ message, tree: tree.sha, parents: [parentSha] }) });
  await gh(c, `/repos/${c.repo}/git/refs/heads/${encodeURIComponent(c.branch)}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha, force: false }) });
  return commit.sha as string;
}

export async function latestRun(c: Conn): Promise<{ status: string; conclusion: string | null; url: string; sha: string } | null> {
  const j = await gh(c, `/repos/${c.repo}/actions/runs?branch=${encodeURIComponent(c.branch)}&per_page=1`);
  const r = j.workflow_runs?.[0];
  return r ? { status: r.status, conclusion: r.conclusion, url: r.html_url, sha: r.head_sha } : null;
}
