import '@fontsource-variable/baloo-bhaijaan-2';
import '@fontsource-variable/readex-pro';
import './styles.css';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(<App />);

// PWA: يعمل الموقع دون إنترنت بعد أول زيارة
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      /* التسجيل اختياري: الموقع يعمل بدونه */
    });
  });
}
