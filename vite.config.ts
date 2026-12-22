import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// مُنير لا يعتمد على أي خادم: الناتج ملفات ثابتة في مجلد dist.
// لنشر الموقع داخل مسار فرعي (مثل /munir/) عدّل BASE_PATH عند البناء.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  build: {
    // محرّكات WebView القديمة على هواتف أندرويد لا تفهم صياغة ES2021+ فتظهر شاشة فارغة
    target: ['chrome80', 'safari14'],
    cssCodeSplit: true,
    assetsInlineLimit: 2048,
  },
});
