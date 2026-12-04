import { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import { ArrowUp, X } from 'lucide-react';
import { useGitHubData } from '../hooks/useGitHubData';
import { useLanguage } from '../hooks/useLanguage';
import {
  HeroSection,
  StatsSection,
  AboutSection,
  TimelineSection,
  ProjectsSection,
  SkillsSection,
  ContactSection
} from '../components/sections';
import { NavigationBar, SectionRail } from '../components/navigation';
import { ScrollProgressBar } from '../components/common';
import { SiteFooter } from '../components/common/SiteFooter';
// ProjectModal só é usado quando o usuário abre um card de projeto — não precisa
// ir no bundle inicial. O nome nomeado exige o .then() pra virar default export.
const ProjectModal = lazy(() =>
  import('../components/modals/ProjectModal').then((m) => ({ default: m.ProjectModal }))
);
import { GITHUB_USERNAME, SITE_TITLE } from '../config';
import { SECTION_IDS } from '../config/sections';
import { useCVPreview } from '../hooks/useCVPreview';
import { useHashScroll } from '../hooks/useHashScroll';
import { useContributions } from '../hooks/useContributions';

function HomePage() {
  const { t, language } = useLanguage();
  const [activeSection, setActiveSection] = useState('home');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Ref, não estado: mudar isso não deve recriar o listener de rolagem (o que
  // zerava a direção da rolagem e fazia o botão de topo piscar).
  const isScrollingRef = useRef(false);
  const [isErrorDismissed, setIsErrorDismissed] = useState(false);


  const { repos: projects, stats, loading, error } = useGitHubData();
  const { openCV, cvPreview } = useCVPreview();
  // O gráfico de contribuições também muda a altura acima de #contato.
  const { loading: contributionsLoading } = useContributions(GITHUB_USERNAME);
  useHashScroll(70, !loading && !contributionsLoading);

  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'pt-BR';
  }, [language]);

  // As páginas de projeto trocam o título da aba e, ao sair, devolvem o que
  // havia antes — que é o do próprio projeto quando o link foi aberto direto.
  // A home sempre reaplica o seu.
  useEffect(() => {
    document.title = SITE_TITLE;
  }, []);

  useEffect(() => {
    setIsErrorDismissed(false);
  }, [error]);

  useEffect(() => {
    let ticking = false;
    let lastY = window.scrollY;
    let goingUp = false;

    const updateActiveSection = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      // 1. Próximo ao topo da página -> 'home'
      if (scrollY < 120) {
        setActiveSection((prev) => (prev !== 'home' ? 'home' : prev));
        return;
      }

      // 2. Próximo ao final da página -> 'contato' (garante ativação no rodapé)
      if (windowHeight + scrollY >= docHeight - 80) {
        setActiveSection((prev) => (prev !== 'contato' ? 'contato' : prev));
        return;
      }

      // 3. Linha de leitura suave a 35% da altura da viewport
      const triggerY = scrollY + windowHeight * 0.35;
      for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
        const id = SECTION_IDS[i];
        const el = document.getElementById(id);
        if (el) {
          const top = el.getBoundingClientRect().top + scrollY;
          if (top <= triggerY) {
            setActiveSection((prev) => (prev !== id ? id : prev));
            return;
          }
        }
      }
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          // Só aparece quando a pessoa rola para cima (quer voltar) e some perto
          // do fim, onde cobriria o rodapé. Rolando para baixo, não tampa texto.
          const y = window.scrollY;
          if (Math.abs(y - lastY) > 8) {
            goingUp = y < lastY;
            lastY = y;
          }
          const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 320;
          setShowScrollTop(goingUp && y > 500 && !nearBottom);

          if (!isScrollingRef.current) {
            updateActiveSection();
          }

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    updateActiveSection();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = useCallback((section) => {
    setActiveSection(section);
    isScrollingRef.current = true;

    const element = document.getElementById(section);
    if (element) {
      const navOffset = 70;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: Math.max(0, elementPosition - navOffset),
        behavior: 'smooth'
      });
      setTimeout(() => { isScrollingRef.current = false; }, 800);
    } else {
      isScrollingRef.current = false;
    }
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // O botão some ao chegar no topo: o foco vai para o logo, não para o nada.
    document.querySelector('[data-home-link]')?.focus({ preventScroll: true });
  }, []);

  const handleProjectSelect = useCallback((project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
  }, []);

  const handleModalClose = useCallback(() => {
    setIsModalOpen(false);
    setSelectedProject(null);
  }, []);

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary relative">

      <div>
        {error && !isErrorDismissed && (
          <div role="status" className="fixed top-20 right-4 sm:right-6 max-w-xs rounded-lg bg-bg-surface border border-accent-signal/60 px-3 py-2 text-xs text-text-primary z-50">
             <div className="flex items-start gap-3">
               <span><span className="font-mono text-accent-signal-text">STATUS / </span>{t(error)}</span>
               <button
                 type="button"
                 onClick={() => setIsErrorDismissed(true)}
                 aria-label={t('modal.close')}
                 className="shrink-0 text-text-secondary hover:text-text-primary"
               >
                 <X size={14} />
               </button>
             </div>
          </div>
        )}

        <ScrollProgressBar />

        <div className="relative z-10 overflow-x-hidden max-w-full">
          <NavigationBar
            activeSection={activeSection}
            onNavigate={scrollToSection}
            onDownloadCV={openCV}
          />

          <main>
            <HeroSection onNavigate={scrollToSection} />
            <StatsSection stats={stats} loading={loading} error={error} username={GITHUB_USERNAME} />
            <AboutSection stats={stats} />
            <TimelineSection />
            <ProjectsSection
              projects={projects}
              loading={loading}
              onSelectProject={handleProjectSelect}
              username={GITHUB_USERNAME}
            />
            <SkillsSection />
            <ContactSection />
          </main>

          <SiteFooter onOpenCV={openCV} />

          <SectionRail activeSection={activeSection} onNavigate={scrollToSection} />

          {showScrollTop && (
            <button
              type="button"
              onClick={scrollToTop}
              aria-label={t('nav.backToTop')}
              title={t('nav.backToTop')}
              // A partir de 1320px a barra lateral de seções faz esse papel.
              className="fixed bottom-5 right-5 z-50 w-11 h-11 min-[1320px]:hidden flex items-center justify-center rounded-lg border border-line bg-bg-surface/95 backdrop-blur text-text-primary hover:border-accent-signal transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-signal"
            >
              <ArrowUp size={18} aria-hidden="true" />
            </button>
          )}

        </div>
      </div>

      {isModalOpen && (
        <Suspense fallback={null}>
          <ProjectModal
            project={selectedProject}
            isOpen={isModalOpen}
            onClose={handleModalClose}
          />
        </Suspense>
      )}

      {cvPreview}
    </div>
  );
}

export default HomePage;
