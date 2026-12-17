import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Munir from './Munir';
import InstallButton from './InstallButton';
import { useStore } from '../lib/storage';

const nav = [
  { to: '/', label: 'الرئيسية', end: true },
  { to: '/explore', label: 'استكشف الأسئلة' },
  { to: '/my-journey', label: 'رحلتي' },
  { to: '/parents', label: 'دليل الوالدين' },
  { to: '/about', label: 'عن مُنير' },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { reduceMotion } = useStore();

  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0 });
  }, [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduceMotion);
  }, [reduceMotion]);

  return (
    <div className="app">
      <a href="#main" className="skip-link">
        انتقل إلى المحتوى
      </a>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand" aria-label="مُنير، الصفحة الرئيسية">
            <span className="brand__face">
              <Munir pose="idle" size={44} animated={false} />
            </span>
            <span className="brand__text">
              <span className="brand__name">مُنير</span>
              <span className="brand__tag">كل سؤال بداية نور!</span>
            </span>
          </Link>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="menu-btn__bars" aria-hidden="true" />
            <span className="sr-only">{open ? 'إغلاق القائمة' : 'فتح القائمة'}</span>
          </button>
          <nav id="main-nav" className={`main-nav ${open ? 'is-open' : ''}`} aria-label="القائمة الرئيسية">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `main-nav__link ${isActive ? 'is-active' : ''}`}>
                {n.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div className="site-footer__brand">
            <Munir pose="reflect" size={70} animated={false} />
            <p>
              <strong>مُنير</strong> — لأن كل سؤال يستحق أن نبحث عن نوره.
              <br />
              موقع مجاني بالكامل، بلا إعلانات ولا حسابات ولا تتبع. يُحفظ تقدّم طفلك على هذا الجهاز فقط.
            </p>
          </div>
          <nav aria-label="روابط إضافية" className="site-footer__links">
            <Link to="/explore">استكشف الأسئلة</Link>
            <Link to="/parents">دليل الوالدين</Link>
            <Link to="/parents/how-to-answer">كيف أجيب عن أسئلة طفلي؟</Link>
            <Link to="/method">منهجية المحتوى والمصادر</Link>
            <Link to="/about">عن مُنير</Link>
            <Link to="/my-journey">رحلتي وإعداداتي</Link>
            <InstallButton />
          </nav>
        </div>
      </footer>
    </div>
  );
}
