import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import UpdateBanner from './UpdateBanner';
import { DownloadApp } from './DownloadApp';
import Munir from './Munir';
import InstallButton from './InstallButton';
import TabBar from './TabBar';
import { isApp } from '../lib/native';
import { actions, useStore } from '../lib/storage';
import { lang, otherLangHref } from '../lib/i18n';
import { t } from '../lib/i18n';

const nav = [
  { to: '/', label: t('الرئيسية'), end: true },
  { to: '/explore', label: t('استكشف الأسئلة') },
  { to: '/my-journey', label: t('رحلتي') },
  { to: '/parents', label: t('دليل الوالدين') },
  { to: '/about', label: t('عن مُنير') },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname, search, hash } = useLocation();
  const { reduceMotion } = useStore();
  // داخل الدرس في التطبيق نُخفي الرأس والشريط السفلي؛ فللدرس زر خروج خاص به
  const focus = isApp && pathname.startsWith('/q/');

  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0 });
  }, [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduceMotion);
  }, [reduceMotion]);

  return (
    <div className={`app ${isApp && !focus ? 'app--tabs' : ''}`}>
      <a href="#main" className="skip-link">
        {t('انتقل إلى المحتوى')}
      </a>
      {!focus && <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand" aria-label={t('مُنير، الصفحة الرئيسية')}>
            <span className="brand__face">
              <Munir pose="idle" size={44} animated={false} />
            </span>
            <span className="brand__text">
              <span className="brand__name">{t('مُنير')}</span>
              <span className="brand__tag">{t('كل سؤال بداية نور!')}</span>
            </span>
          </Link>
          {!isApp && <><button
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="menu-btn__bars" aria-hidden="true" />
            <span className="sr-only">{open ? t('إغلاق القائمة') : t('فتح القائمة')}</span>
          </button>
          <nav id="main-nav" className={`main-nav ${open ? 'is-open' : ''}`} aria-label={t('القائمة الرئيسية')}>
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `main-nav__link ${isActive ? 'is-active' : ''}`}>
                {n.label}
              </NavLink>
            ))}
            <a
              className="main-nav__link lang-switch"
              href={otherLangHref(pathname, search, hash)}
              lang={lang === 'en' ? 'ar' : 'en'}
              hrefLang={lang === 'en' ? 'ar' : 'en'}
              onClick={() => actions.setLang(lang === 'en' ? 'ar' : 'en')}
            >
              {lang === 'en' ? 'العربية' : 'English'}
            </a>
          </nav></>}
        </div>
      </header>}

      <main id="main" tabIndex={-1}>
        {/* التحديث يُطبَّق تلقائيًا عند الفتح التالي، فلا نقاطع الطفل به */}
        {pathname.startsWith('/parents') && <UpdateBanner />}
        <Outlet />
      </main>

      {isApp ? !focus && <TabBar /> : <footer className="site-footer">
        <div className="container site-footer__inner">
          <div className="site-footer__brand">
            <Munir pose="reflect" size={70} animated={false} />
            <p>
              <strong>{t('مُنير')}</strong> {t('— لأن كل سؤال يستحق أن نبحث عن نوره.')}
              <br />
              {t('موقع مجاني بالكامل، بلا إعلانات ولا حسابات ولا تتبع. يُحفظ تقدّم طفلك على هذا الجهاز فقط.')}
            </p>
          </div>
          <nav aria-label={t('روابط إضافية')} className="site-footer__links">
            <Link to="/explore">{t('استكشف الأسئلة')}</Link>
            <Link to="/parents">{t('دليل الوالدين')}</Link>
            <Link to="/parents/how-to-answer">{t('كيف أجيب عن أسئلة طفلي؟')}</Link>
            <Link to="/method">{t('منهجية المحتوى والمصادر')}</Link>
            <Link to="/about">{t('عن مُنير')}</Link>
            <Link to="/feedback">{t('اقتراح تعديل')}</Link>
            <Link to="/my-journey">{t('رحلتي وإعداداتي')}</Link>
            <DownloadApp compact />
            <InstallButton />
          </nav>
        </div>
      </footer>}
    </div>
  );
}
