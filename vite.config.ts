import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// مُنير لا يعتمد على أي خادم: الناتج ملفات ثابتة في مجلد dist.
// لنشر الموقع داخل مسار فرعي (مثل /munir/) عدّل BASE_PATH عند البناء.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    assetsInlineLimit: 2048,
  },
});
