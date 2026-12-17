import { useEffect, useState } from 'react';
import { t } from '../lib/i18n';

// نصوص افتتاحية تظهر مرة واحدة في كل جلسة عند فتح الموقع، ويمكن تخطيها
const KEY = 'munir:intro-seen';
const LINES = () => [t('أهلًا بك! أنا مُنير'), t('كل سؤال بداية نور!'), t('هيا نكتشف معًا، بهدوء وفرح')];
const STEP = 1700;

export default function Intro() {
  const [open, setOpen] = useState(() => {
    try {
      return !sessionStorage.getItem(KEY) && !location.pathname.includes('/admin');
    } catch {
      return false;
    }
  });
  const [i, setI] = useState(0);
  const lines = LINES();

  const close = () => {
    try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ }
    setOpen(false);
  };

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
