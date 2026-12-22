import { NavLink } from 'react-router-dom';
import { t } from '../lib/i18n';

// شريط التنقل السفلي داخل التطبيق: ثلاثة أبواب للطفل، وباب واضح لوليّ الأمر
const tabs = [
  { to: '/', label: t('الرئيسية'), end: true, d: 'M4 11 L12 4 L20 11 V20 H14.5 V14 H9.5 V20 H4 Z' },
  { to: '/explore', label: t('الأسئلة'), d: 'M10.5 4 a6.5 6.5 0 1 0 0 13 a6.5 6.5 0 1 0 0 -13 M15.5 15.5 L20.5 20.5' },
  { to: '/my-journey', label: t('رحلتي'), d: 'M12 3.5 L14.6 9 L20.5 9.7 L16.1 13.8 L17.3 19.8 L12 16.8 L6.7 19.8 L7.9 13.8 L3.5 9.7 L9.4 9 Z' },
  { to: '/parents', label: t('للوالدين'), d: 'M8.5 5 a3 3 0 1 0 0 6 a3 3 0 1 0 0 -6 M3 20 c0 -8 11 -8 11 0 M17 10 a2.2 2.2 0 1 0 0 4.4 a2.2 2.2 0 1 0 0 -4.4 M16.5 17 c3 -.6 4.5 1 4.5 3' },
];

export default function TabBar() {
  return (
    <nav className="tab-bar" aria-label={t('القائمة الرئيسية')}>
      {tabs.map((x) => (
        <NavLink key={x.to} to={x.to} end={x.end} className={({ isActive }) => `tab-bar__link ${isActive ? 'is-active' : ''}`}>
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
            <path d={x.d} />
          </svg>
          {x.label}
        </NavLink>
      ))}
    </nav>
  );
}
