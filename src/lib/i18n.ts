// اللغة تُحدَّد من الرابط عند تحميل الصفحة: /en/... إنجليزي، وغير ذلك عربي.
// تبديل اللغة = الانتقال إلى الرابط المقابل، فاللغة ثابتة طوال عمر الصفحة (t() دالة عادية).
import { en } from '../i18n/en';

export type Lang = 'ar' | 'en';

const base: string = ((import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/').replace(/\/$/, '');

export const lang: Lang = (() => {
  if (typeof location === 'undefined') return 'ar';
  const p = location.pathname;
  return p === `${base}/en` || p.startsWith(`${base}/en/`) ? 'en' : 'ar';
})();

export const dir = lang === 'en' ? 'ltr' : 'rtl';
export const routerBase = base + (lang === 'en' ? '/en' : '');

/** يترجم نصًّا عربيًا إلى لغة الصفحة. المفتاح هو النص العربي نفسه. {name} تُستبدل من vars. */
export function t(ar: string, vars?: Record<string, string | number>): string {
  let s = lang === 'en' ? (en[ar] ?? ar) : ar;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
  return s;
}

/** الرابط المقابل للصفحة الحالية باللغة الأخرى */
export function otherLangHref(routerPath: string, search = '', hash = ''): string {
  const target = lang === 'en' ? base : `${base}/en`;
  const p = routerPath === '/' ? '/' : routerPath;
  return `${target}${p}${search}${hash}` || '/';
}

/** علامات الاقتباس حسب اللغة */
export const quote = (s: string) => (lang === 'en' ? `“${s}”` : `«${s}»`);
