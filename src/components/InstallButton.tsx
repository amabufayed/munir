import { useEffect, useState } from 'react';
import { t } from '../lib/i18n';

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** زر «ثبّت مُنير على جهازك» يظهر فقط حين يسمح المتصفح بالتثبيت (PWA). */
export default function InstallButton() {
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as InstallEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setEvt(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);
  if (installed) return <span className="chip">{t('✓ تم تثبيت مُنير')}</span>;
  if (!evt) return null;
  return (
    <button
      type="button"
      className="btn btn--gold btn--sm"
      onClick={async () => {
        await evt.prompt();
        await evt.userChoice;
        setEvt(null);
      }}
    >
      {t('ثبّت مُنير على جهازك')}
    </button>
  );
}
