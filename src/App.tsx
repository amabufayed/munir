import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Intro from './components/Intro';
import Layout from './components/Layout';
import Home from './pages/Home';
import Explore from './pages/Explore';
import CategoryPage from './pages/CategoryPage';
import Lesson from './pages/Lesson';
import { ParentsHome, ParentGuidePage, HowToAnswer } from './pages/Parents';
import { Method, About, Feedback, MyJourney, NotFound } from './pages/Static';
import { actions } from './lib/storage';
import { routerBase } from './lib/i18n';
import { startContentUpdate } from './lib/contentUpdate';

// لوحة التحكم تُحمَّل عند الحاجة فقط حتى لا تثقل الموقع
const AdminApp = lazy(() => import('./admin/AdminApp'));

export default function App() {
  useEffect(() => {
    actions.countVisit();
    startContentUpdate();
  }, []);
  return (
    <BrowserRouter basename={routerBase || undefined}>
      <Intro />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="explore" element={<Explore />} />
          <Route path="category/:slug" element={<CategoryPage />} />
          <Route path="q/:slug" element={<Lesson />} />
          <Route path="parents" element={<ParentsHome />} />
          <Route path="parents/how-to-answer" element={<HowToAnswer />} />
          <Route path="parents/:slug" element={<ParentGuidePage />} />
          <Route path="method" element={<Method />} />
          <Route path="feedback" element={<Feedback />} />
          <Route path="about" element={<About />} />
          <Route path="admin" element={<Suspense fallback={<p className="container">…</p>}><AdminApp /></Suspense>} />
          <Route path="my-journey" element={<MyJourney />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
