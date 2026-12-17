// يولّد أيقونات PWA وصورة المشاركة (OG) من رسمة مُنير نفسها. شغّله مرة واحدة: npm run assets
import { writeFileSync, mkdirSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { Resvg } from '@resvg/resvg-js';
import Munir from '../src/components/Munir';

mkdirSync('public/icons', { recursive: true });

const munirSvg = (pose: 'welcome' | 'idle') =>
  renderToStaticMarkup(<Munir pose={pose} size={200} animated={false} />)
    .replace(/<svg[^>]*>/, '')
    .replace('</svg>', '');

function png(svg: string, width: number, fonts = false) {
  return new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: fonts ? { loadSystemFonts: true, defaultFontFamily: 'Tahoma' } : undefined,
  })
    .render()
    .asPng();
}

// أيقونة مربعة: وجه مُنير على خلفية عاجية دافئة
function iconSvg(size: number, padding: number, bg: string) {
  const inner = size - padding * 2;
  const scale = inner / 200 / 1.0;
  // نقتصّ الجزء العلوي (الوجه والجذع) من الرسمة 200×260
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" fill="${bg}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${inner / 2}" fill="#dff0ee"/>
    <g transform="translate(${padding} ${padding - inner * 0.08}) scale(${scale})">${munirSvg('idle')}</g>
  </svg>`;
}

writeFileSync('public/icons/icon-192.png', png(iconSvg(512, 40, '#FFF9EF'), 192));
writeFileSync('public/icons/icon-512.png', png(iconSvg(512, 40, '#FFF9EF'), 512));
writeFileSync('public/icons/icon-maskable-512.png', png(iconSvg(512, 120, '#19324D'), 512));
writeFileSync('public/icons/apple-touch-icon.png', png(iconSvg(512, 40, '#FFF9EF'), 180));

// favicon: أيقونة SVG خفيفة
writeFileSync(
  'public/favicon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#19324D"/><g transform="translate(6 2) scale(.26)">${munirSvg('idle')}</g></svg>`,
);

// صورة المشاركة 1200×630
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#FFF9EF"/>
  <circle cx="300" cy="330" r="250" fill="#dff0ee"/>
  <circle cx="300" cy="330" r="170" fill="#F3C969" opacity=".35"/>
  <g transform="translate(110 40) scale(1.5)">${munirSvg('welcome')}</g>
  <text direction="rtl" x="1090" y="290" text-anchor="end" font-size="130" font-weight="700" fill="#19324D">مُنير</text>
  <text direction="rtl" x="1090" y="390" text-anchor="end" font-size="52" fill="#368F89">كل سؤال بداية نور</text>
  <text direction="rtl" x="1090" y="470" text-anchor="end" font-size="34" fill="#5f7184">رحلات تعليمية للأطفال من 4 إلى 12 سنة</text>
</svg>`;
writeFileSync('public/og-image.png', png(og, 1200, true));

writeFileSync(
  'public/manifest.webmanifest',
  JSON.stringify(
    {
      name: 'مُنير | كل سؤال بداية نور',
      short_name: 'مُنير',
      description: 'منصة تعليمية إسلامية تفاعلية للأطفال',
      lang: 'ar',
      dir: 'rtl',
      start_url: './',
      scope: './',
      display: 'standalone',
      background_color: '#FFF9EF',
      theme_color: '#19324D',
      categories: ['education', 'kids'],
      icons: [
        { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  ),
);
console.log('تم توليد الأيقونات والمانيفست وصورة المشاركة في public/');
