// بعد vite build: ينسخ index.html لكل مسار (روابط مباشرة بلا إعدادات خادم)،
// ويضبط SEO لكل صفحة، ويولّد sitemap.xml وrobots.txt وملف 404.html وService Worker.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { categories } from '../src/content/categories';
import { questions } from '../src/content';

const SITE = (process.env.SITE_URL || 'https://example.com').replace(/\/+$/, '');
const BASE = '/' + (process.env.BASE_PATH || '/').replace(/^\/+|\/+$/g, '') + '/';
const BASE_CLEAN = BASE === '//' ? '/' : BASE;
const DIST = 'dist';
const html = readFileSync(join(DIST, 'index.html'), 'utf8');

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const trim = (s: string, n = 160) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

interface Route { path: string; title: string; desc: string; priority: string }
const routes: Route[] = [
  { path: '', title: 'مُنير | كل سؤال بداية نور', desc: 'منصة تعليمية إسلامية تفاعلية مجانية تساعد الأطفال من 4 إلى 12 سنة على اكتشاف إجابات أسئلتهم الكبرى، وتساعد الوالدين على الحوار معهم.', priority: '1.0' },
  { path: 'explore', title: 'استكشف الأسئلة | مُنير', desc: 'ابحث عن سؤالك أو تصفّح أسئلة مُنير حسب التصنيف والعمر.', priority: '0.9' },
  { path: 'parents', title: 'دليل الوالدين | مُنير', desc: 'إجابات مقترحة لأسئلة الأطفال الإيمانية، مع الشرح التربوي والأدلة وما ينبغي تجنبه.', priority: '0.8' },
  { path: 'parents/how-to-answer', title: 'كيف أجيب عن أسئلة طفلي؟ | مُنير', desc: 'دليل عملي للوالدين في الإجابة عن أسئلة الأطفال الإيمانية بحكمة وصدق.', priority: '0.8' },
  { path: 'method', title: 'منهجية المحتوى والمصادر | مُنير', desc: 'كيف كُتب محتوى مُنير، وما مصادره، وما حالة مراجعته.', priority: '0.6' },
  { path: 'about', title: 'عن مُنير | مُنير', desc: 'تعرّف إلى مُنير، صديق الأطفال في رحلة الأسئلة والاكتشاف.', priority: '0.5' },
  { path: 'my-journey', title: 'رحلتي | مُنير', desc: 'تقدّمك وشاراتك وأسئلتك المفضلة وإعداداتك، محفوظة على جهازك فقط.', priority: '0.3' },
  ...categories.map((c) => ({ path: `category/${c.slug}`, title: `${c.title} | مُنير`, desc: c.description, priority: '0.7' })),
  ...questions.map((q) => ({ path: `q/${q.slug}`, title: `${q.title} | مُنير`, desc: trim(q.simpleAnswer), priority: '0.9' })),
  ...questions.map((q) => ({ path: `parents/${q.slug}`, title: `دليل الوالدين: ${q.title} | مُنير`, desc: trim(q.parentGuide.whyAsk), priority: '0.6' })),
];

// المسارات الفرعية تُخدَم كمجلدات (…/index.html)، فنكتب الرابط الأساسي بشرطة أخيرة
const abs = (p: string) => `${SITE}${BASE_CLEAN}${p}${p && !p.includes('.') ? '/' : ''}`;
const ogImage = `${SITE}${BASE_CLEAN}og-image.png`;

function pageHtml(r: Route) {
  const url = abs(r.path);
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(r.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(r.desc)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(r.title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(r.desc)}$2`)
    .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${ogImage}$2`)
    .replace('</head>', `    <link rel="canonical" href="${url}" />\n    <meta property="og:url" content="${url}" />\n  </head>`);
}

for (const r of routes) {
  if (r.path === '') {
    writeFileSync(join(DIST, 'index.html'), pageHtml(r));
  } else {
    mkdirSync(join(DIST, r.path), { recursive: true });
    writeFileSync(join(DIST, r.path, 'index.html'), pageHtml(r));
  }
}

// 404.html: الواجهة نفسها (تعرض صفحة «ضاعت هذه الصفحة») لأي رابط غير معروف
writeFileSync(join(DIST, '404.html'), html.replace(/<title>[\s\S]*?<\/title>/, '<title>الصفحة غير موجودة | مُنير</title>').replace('</head>', '    <meta name="robots" content="noindex" />\n  </head>'));

// sitemap وrobots (my-journey لا تُفهرس)
const today = new Date().toISOString().slice(0, 10);
const indexable = routes.filter((r) => r.path !== 'my-journey');
writeFileSync(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable
    .map((r) => `  <url><loc>${abs(r.path)}</loc><lastmod>${today}</lastmod><priority>${r.priority}</priority></url>`)
    .join('\n')}\n</urlset>\n`,
);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: ${BASE_CLEAN}my-journey\n\nSitemap: ${abs('sitemap.xml')}\n`);

// Service Worker: تخزين ملفات التطبيق للعمل دون إنترنت
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const files = walk(DIST)
  .map((p) => relative(DIST, p).replace(/\\/g, '/'))
  .filter((f) => !/(^|\/)index\.html$/.test(f) || f === 'index.html')
  .filter((f) => !['sw.js', '404.html', 'sitemap.xml', 'robots.txt', 'og-image.png'].includes(f) && !f.startsWith('audio/'));
const version = createHash('md5').update(files.join('|') + html.length).digest('hex').slice(0, 10);
const precache = ['', ...files.filter((f) => f !== 'index.html')];

writeFileSync(
  join(DIST, 'sw.js'),
  `const CACHE = 'munir-${version}';
const PRECACHE = ${JSON.stringify(precache)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE.map((p) => new URL(p, self.registration.scope).href))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('munir-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.headers.has('range')) return; // الصوت: يُترك للمتصفح
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match(req).then((r) => r || caches.match(new URL('', self.registration.scope).href))));
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })),
  );
});
`,
);
console.log(`تم: ${routes.length} صفحة + 404 + sitemap + robots + sw (${precache.length} ملفات مخزّنة). SITE_URL=${SITE} BASE=${BASE_CLEAN}`);
