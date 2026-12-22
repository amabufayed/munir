import '@fontsource-variable/baloo-bhaijaan-2';
import '@fontsource-variable/readex-pro';
import './styles.css';
import { createRoot } from 'react-dom/client';
import { loadEnglish } from './content/data/files';
import { dir, lang } from './lib/i18n';
import { getState } from './lib/storage';

document.documentElement.lang = lang;
document.documentElement.dir = dir;

// من فتح الجذر وكان قد اختار الإنجليزية سابقًا يُحوَّل إلى /en/ (روابط اللغة نفسها لا تُحوَّل أبدًا)
const root = import.meta.env.BASE_URL;
if (lang === 'ar' && (location.pathname === root || location.pathname === root.replace(/\/$/, '')) && getState().lang === 'en') {
  location.replace(`${root}en/${location.search}`);
}

// التطبيق يُحمَّل بعد الترجمة لأن وحداته تقرأ المحتوى لحظة تحميلها
async function start() {
  if (lang === 'en') await loadEnglish();
  const { default: App } = await import('./App');
  createRoot(document.getElementById('root')!).render(<App />);
}
void start();

// PWA: يعمل الموقع دون إنترنت بعد أول زيارة
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      /* التسجيل اختياري: الموقع يعمل بدونه */
    });
  });
}
