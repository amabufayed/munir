import { APK_URL } from '../config';
import { isNative } from '../lib/native';
import { t } from '../lib/i18n';

// خيار تنزيل تطبيق الأندرويد (لا يظهر داخل التطبيق نفسه)
export function DownloadApp({ compact = false }: { compact?: boolean }) {
  if (isNative) return null;
  if (compact) return <a href={APK_URL} download>{t('تنزيل تطبيق أندرويد')}</a>;
  return (
    <aside className="download-app">
      <div>
        <strong>{t('حمّل تطبيق مُنير لأندرويد')}</strong>
        <p>{t('يعمل دون إنترنت، ويتحدّث بالأسئلة الجديدة عند الاتصال.')}</p>
      </div>
      <a className="btn btn--primary" href={APK_URL} download>{t('تنزيل التطبيق')}</a>
      <small className="muted">{t('ملف APK للأندرويد: قد يطلب هاتفك السماح بالتثبيت من هذا المصدر.')}</small>
    </aside>
  );
}
