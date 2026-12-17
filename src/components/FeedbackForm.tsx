import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FEEDBACK_ACCESS_KEY } from '../config';
import { t } from '../lib/i18n';

// نموذج اقتراح تعديل المحتوى. يُرسل إلى خدمة Web3Forms التي تحوّله إلى بريد صاحب الموقع، والبريد غير موجود في كود الموقع.
export function FeedbackForm({ page }: { page?: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle');
  if (!FEEDBACK_ACCESS_KEY) return null;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get('botcheck')) return;
    data.set('access_key', FEEDBACK_ACCESS_KEY);
    data.set('subject', 'اقتراح تعديل على محتوى مُنير');
    data.set('from_name', 'موقع مُنير');
    data.set('page', page || location.pathname);
    setState('sending');
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      const j = await r.json();
      if (j.success) { setState('ok'); form.reset(); } else setState('error');
    } catch {
      setState('error');
    }
  }

  return (
    <form className="feedback" onSubmit={submit}>
      <label>
        {t('اقتراحك أو ملاحظتك')}
        <textarea name="message" required minLength={10} maxLength={3000} rows={5} />
      </label>
      <label>
        {t('بريدك للرد عليك (اختياري)')}
        <input type="email" name="email" autoComplete="email" />
      </label>
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" style={{ display: 'none' }} />
      <button type="submit" className="btn btn--primary" disabled={state === 'sending'}>
        {state === 'sending' ? t('جارٍ الإرسال…') : t('أرسل الاقتراح')}
      </button>
      {state === 'ok' && <p role="status" className="feedback__ok">{t('شكرًا لك! وصلنا اقتراحك.')}</p>}
      {state === 'error' && <p role="alert" className="feedback__err">{t('تعذّر الإرسال، حاول مرة أخرى بعد قليل.')}</p>}
    </form>
  );
}

export function FeedbackNote() {
  if (!FEEDBACK_ACCESS_KEY) return null;
  return (
    <aside className="feedback-note">
      {t('هل لديك اقتراح لتعديل هذا المحتوى؟ أرسله لنا عبر')} <Link to="/feedback">{t('نموذج الاقتراحات')}</Link>.
    </aside>
  );
}
