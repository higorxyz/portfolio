import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';

// Só quem abre um estudo de caso baixa a página (e as imagens) dele.
const CaseStudyPage = lazy(() => import('./pages/CaseStudyPage'));

// Página de projeto sempre abre no topo; a home cuida do próprio scroll
// (hash via useHashScroll, ou a posição em que o visitante estava).
const ScrollToTopOnProjectRoute = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname.startsWith('/projetos/')) window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

function App() {
  return (
    <>
      <ScrollToTopOnProjectRoute />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/projetos/:slug"
          element={
            <Suspense fallback={<div className="min-h-screen bg-bg-primary" />}>
              <CaseStudyPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default App;
