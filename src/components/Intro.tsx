import { useEffect, useState } from 'react';
import { t } from '../lib/i18n';

// نصوص افتتاحية تظهر أول مرة فقط، أو عند العودة بعد انقطاع، ويمكن تخطيها
const KEY = 'munir:last-active';
const AWAY_DAYS = 7;

// تُقرأ مرة واحدة عند التحميل، قبل أن يُحدَّث وقت آخر استخدام
const shouldShow = (() => {
  try {
    if (location.pathname.includes('/admin')) return false;
    const last = Number(localStorage.getItem(KEY));
    return !last || Date.now() - last > AWAY_DAYS * 86_400_000;
  } catch {
    return false;
  }
})();
const markActive = () => {
  try { localStorage.setItem(KEY, String(Date.now())); } catch { /* ignore */ }
};

const LINES = () => [t('أهلًا بك! أنا مُنير'), t('كل سؤال بداية نور!'), t('هيا نكتشف معًا، بهدوء وفرح')];
const STEP = 1700;

export default function Intro() {
  const [open, setOpen] = useState(shouldShow);
  const [i, setI] = useState(0);
  const lines = LINES();

  const close = () => setOpen(false);

  useEffect(() => {
    markActive();
    document.addEventListener('visibilitychange', markActive);
    return () => document.removeEventListener('visibilitychange', markActive);
  }, []);

  useEffect(() => {
    if (!open) return;
    if (i >= lines.length) { const id = setTimeout(close, 600); return () => clearTimeout(id); }
    const id = setTimeout(() => setI((n) => n + 1), STEP);
    return () => clearTimeout(id);
  }, [open, i]);

  if (!open) return null;
  return (
    <div className="intro" role="dialog" aria-label={t('مرحبًا بك')} onClick={close}>
      <div className="intro__text" key={i} aria-live="polite">{lines[Math.min(i, lines.length - 1)]}</div>
      <button type="button" className="btn btn--ghost btn--sm intro__skip" onClick={close}>{t('تخطَّ')}</button>
    </div>
  );
}
