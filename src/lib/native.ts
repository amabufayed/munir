// هل الصفحة تعمل داخل تطبيق أندرويد (Capacitor)؟ في المتصفح العادي تبقى false فلا يتغير شيء.
const w = (typeof window !== 'undefined' ? window : undefined) as (Window & { Capacitor?: any; androidBridge?: unknown }) | undefined;

export const isNative: boolean = (() => {
  if (!w) return false;
  try {
    if (w.localStorage?.getItem('munir:force-native') === '1') return true; // للتجربة فقط
  } catch { /* ignore */ }
  const c = w.Capacitor;
  if (c) {
    const p = c.isNativePlatform?.() ?? (c.getPlatform?.() ?? c.platform);
    if (p === true || (typeof p === 'string' && p !== 'web')) return true;
  }
  return !!w.androidBridge;
})();

// التطبيق بمعناه الأوسع: أندرويد أو موقع مثبَّت على الشاشة الرئيسية. للواجهة فقط، ولا يؤثر في تحديث المحتوى.
export const isApp: boolean = isNative || !!w?.matchMedia?.('(display-mode: standalone)').matches;
