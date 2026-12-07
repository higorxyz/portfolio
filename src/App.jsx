import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import { loadCaseStudyPage } from './pages/caseStudyLoader';
import { CommandPaletteHost } from './features/command-palette/CommandPaletteHost';

// Só quem abre um estudo de caso baixa a página (e as imagens) dele.
const CaseStudyPage = lazy(loadCaseStudyPage);

// Página de projeto sempre abre no topo; a home cuida do próprio scroll
// (hash via useHashScroll, ou a posição em que o visitante estava).
const ScrollToTopOnProjectRoute = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    // 'instant': com o scroll-behavior: smooth do html, a página nova abriria
    // rolando de onde a anterior estava até o topo.
    if (pathname.startsWith('/projetos/')) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

function App() {
  return (
    <>
      <ScrollToTopOnProjectRoute />
      <CommandPaletteHost />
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
