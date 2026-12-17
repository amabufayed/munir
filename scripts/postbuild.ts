// بعد vite build: ينسخ index.html لكل مسار (روابط مباشرة بلا إعدادات خادم)،
// ويضبط SEO لكل صفحة، ويولّد sitemap.xml وrobots.txt وملف 404.html وService Worker.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { categories } from '../src/content/categories';
import { questionsAr } from '../src/content';
import { applyOverlay } from '../src/content/overlay';
import { en } from '../src/i18n/en';
import type { Question } from '../src/content/types';

const SITE = (process.env.SITE_URL || 'https://example.com').replace(/\/+$/, '');
const BASE = '/' + (process.env.BASE_PATH || '/').replace(/^\/+|\/+$/g, '') + '/';
const BASE_CLEAN = BASE === '//' ? '/' : BASE;
const DIST = 'dist';
const html = readFileSync(join(DIST, 'index.html'), 'utf8');

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const trim = (s: string, n = 160) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

interface Route { path: string; lang: 'ar' | 'en'; title: string; desc: string; priority: string }

const T = (s: string) => en[s] ?? s;
const enQuestions: Question[] = questionsAr.map((q) => {
  const f = `src/content/en/q/${q.slug}.json`;
  return existsSync(f) ? applyOverlay(q, JSON.parse(readFileSync(f, 'utf8'))) : q;
});

const pages = [
  { path: '', ar: 'مُنير | كل سؤال بداية نور', desc: 'منصة تعليمية إسلامية تفاعلية مجانية تساعد الأطفال من 4 إلى 12 سنة على اكتشاف إجابات أسئلتهم الكبرى، وتساعد الوالدين على الحوار معهم.', priority: '1.0' },
  { path: 'explore', ar: 'استكشف الأسئلة', desc: 'ابحث عن سؤالك أو تصفّح أسئلة مُنير حسب التصنيف والعمر.', priority: '0.9' },
  { path: 'parents', ar: 'دليل الوالدين', desc: 'إجابات مقترحة لأسئلة الأطفال الإيمانية، مع الشرح التربوي والأدلة وما ينبغي تجنبه.', priority: '0.8' },
  { path: 'parents/how-to-answer', ar: 'كيف أجيب عن أسئلة طفلي؟', desc: 'دليل عملي للوالدين في الإجابة عن أسئلة الأطفال الإيمانية بحكمة وصدق.', priority: '0.8' },
  { path: 'method', ar: 'منهجية المحتوى والمصادر', desc: 'كيف كُتب محتوى مُنير، وما مصادره.', priority: '0.6' },
  { path: 'feedback', ar: 'اقتراح تعديل', desc: 'اقترح تعديلًا على محتوى مُنير أو أرسل ملاحظة، وسنقرؤها بعناية.', priority: '0.4' },
  { path: 'about', ar: 'عن مُنير', desc: 'تعرّف إلى مُنير، صديق الأطفال في رحلة الأسئلة والاكتشاف.', priority: '0.5' },
  { path: 'my-journey', ar: 'رحلتي', desc: 'تقدّمك وشاراتك وأسئلتك المفضلة وإعداداتك، وكلها محفوظة على جهازك فقط.', priority: '0.3' },
];
const enHome = { title: 'Munir | Every question is the start of light', desc: T('مُنير منصة تعليمية إسلامية تفاعلية مجانية تساعد الأطفال من 4 إلى 12 سنة على اكتشاف إجابات أسئلتهم الكبرى، وتساعد الوالدين على الحوار معهم.') };

function build(lang: 'ar' | 'en'): Route[] {
  const L = lang === 'en';
  const brand = L ? 'Munir' : 'مُنير';
  const qs = L ? enQuestions : questionsAr;
  return [
    ...pages.map((p) => ({
      path: p.path,
      lang,
      title: p.path === '' ? (L ? enHome.title : p.ar) : `${L ? T(p.ar) : p.ar} | ${brand}`,
      desc: L ? (p.path === '' ? enHome.desc : T(p.desc)) : p.desc,
      priority: p.priority,
    })),
    ...categories.map((c) => ({ path: `category/${c.slug}`, lang, title: `${L ? T(c.title) : c.title} | ${brand}`, desc: L ? T(c.description) : c.description, priority: '0.7' })),
    ...qs.map((q) => ({ path: `q/${q.slug}`, lang, title: `${q.title} | ${brand}`, desc: trim(q.simpleAnswer), priority: '0.9' })),
    ...qs.map((q) => ({ path: `parents/${q.slug}`, lang, title: `${L ? "Parents' guide" : "دليل الوالدين"}: ${q.title} | ${brand}`, desc: trim(q.parentGuide.whyAsk), priority: '0.6' })),
  ];
}
const routes: Route[] = [...build('ar'), ...build('en')];
const outDir = (r: Route) => (r.lang === 'en' ? join('en', r.path) : r.path);
const urlPath = (r: Route) => (r.lang === 'en' ? (r.path ? `en/${r.path}` : 'en') : r.path);

// المسارات الفرعية تُخدَم كمجلدات (…/index.html)، فنكتب الرابط الأساسي بشرطة أخيرة
const abs = (p: string) => `${SITE}${BASE_CLEAN}${p}${p && !p.includes('.') ? '/' : ''}`;
const ogImage = `${SITE}${BASE_CLEAN}og-image.png`;

const NOSCRIPT_EN = 'Munir needs JavaScript to be enabled in the browser.';
const altOf = (r: Route) => routes.find((x) => x.path === r.path && x.lang !== r.lang)!;

function pageHtml(r: Route) {
  const url = abs(urlPath(r));
  const other = altOf(r);
  const arUrl = abs(urlPath(r.lang === 'ar' ? r : other));
  const enUrl = abs(urlPath(r.lang === 'en' ? r : other));
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(r.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(r.desc)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(r.title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(r.desc)}$2`)
    .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${ogImage}$2`)
    .replace(
      '</head>',
      `    <link rel="canonical" href="${url}" />\n    <link rel="alternate" hreflang="ar" href="${arUrl}" />\n    <link rel="alternate" hreflang="en" href="${enUrl}" />\n    <link rel="alternate" hreflang="x-default" href="${arUrl}" />\n    <meta property="og:url" content="${url}" />\n  </head>`,
    );
  if (r.lang === 'en') out = out.replace('<html lang="ar" dir="rtl">', '<html lang="en" dir="ltr">').replace(/(<noscript>)[^<]*(<\/noscript>)/, `$1${NOSCRIPT_EN}$2`).replace(/(<meta property="og:locale" content=")[^"]*(")/, '$1en_US$2');
  return out;
}

for (const r of routes) {
  const dirPath = outDir(r);
  if (dirPath === '') {
    writeFileSync(join(DIST, 'index.html'), pageHtml(r));
  } else {
    mkdirSync(join(DIST, dirPath), { recursive: true });
    writeFileSync(join(DIST, dirPath, 'index.html'), pageHtml(r));
  }
}

// لوحة التحكم: صفحة ثابتة غير مفهرسة
mkdirSync(join(DIST, 'admin'), { recursive: true });
writeFileSync(
  join(DIST, 'admin', 'index.html'),
  html.replace(/<title>[\s\S]*?<\/title>/, '<title>لوحة التحكم | مُنير</title>').replace('</head>', '    <meta name="robots" content="noindex, nofollow" />\n  </head>'),
);

// 404.html: الواجهة نفسها (تعرض صفحة «ضاعت هذه الصفحة») لأي رابط غير معروف
writeFileSync(join(DIST, '404.html'), html.replace(/<title>[\s\S]*?<\/title>/, '<title>الصفحة غير موجودة | مُنير</title>').replace('</head>', '    <meta name="robots" content="noindex" />\n  </head>'));

// content.json: كل المحتوى في ملف واحد ليتحقق منه تطبيق الأندرويد عند الاتصال بالإنترنت ويحدّث نفسه
const readDir = (dir: string) => Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), JSON.parse(readFileSync(join(dir, f), 'utf8'))]));
const contentCore = {
  questions: readDir('src/content/data/questions'),
  en: readDir('src/content/en/q'),
  categories: JSON.parse(readFileSync('src/content/data/categories.json', 'utf8')),
  categoriesEn: JSON.parse(readFileSync('src/content/data/categories.en.json', 'utf8')),
};
writeFileSync(join(DIST, 'content.json'), JSON.stringify({ version: createHash('md5').update(JSON.stringify(contentCore)).digest('hex').slice(0, 12), builtAt: Date.now(), ...contentCore }));

// sitemap وrobots (my-journey لا تُفهرس)
const today = new Date().toISOString().slice(0, 10);
const indexable = routes.filter((r) => r.path !== 'my-journey');
writeFileSync(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${indexable
    .map((r) => `  <url><loc>${abs(urlPath(r))}</loc>${['ar', 'en'].map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(urlPath(l === r.lang ? r : altOf(r)))}"/>`).join('')}<lastmod>${today}</lastmod><priority>${r.priority}</priority></url>`)
    .join('\n')}\n</urlset>\n`,
);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: ${BASE_CLEAN}my-journey\nDisallow: ${BASE_CLEAN}en/my-journey\n\nSitemap: ${abs('sitemap.xml')}\n`);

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
  .filter((f) => !['sw.js', '404.html', 'sitemap.xml', 'robots.txt', 'og-image.png', 'content.json'].includes(f) && !f.startsWith('audio/'));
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
