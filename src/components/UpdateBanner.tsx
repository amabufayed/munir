import { useContentUpdateReady } from '../lib/contentUpdate';
import { t } from '../lib/i18n';

// يظهر في تطبيق الأندرويد فقط حين يُنزَّل محتوى أحدث (أسئلة جديدة أو معدّلة)
export default function UpdateBanner() {
  const ready = useContentUpdateReady();
  if (!ready) return null;
  return (
    <div className="update-banner" role="status">
      <span>{t('تم تحديث الأسئلة والمحتوى!')}</span>
      <button type="button" className="btn btn--primary btn--sm" onClick={() => location.reload()}>{t('حدّث الآن')}</button>
    </div>
  );
}
