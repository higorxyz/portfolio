import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useCVPreview } from '../hooks/useCVPreview';
import { NavigationBar } from '../components/navigation/NavigationBar';
import { SiteFooter } from '../components/common/SiteFooter';
import { button } from '../components/ui/buttons';

// 404 no mesmo tom do resto: menu, rodapé e o erro como saída de terminal.
// Também é o que aparece em /projetos/<slug-que-não-existe>.
export default function NotFoundPage() {
  const { t, language } = useLanguage();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { openCV, cvPreview } = useCVPreview();

  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'pt-BR';
  }, [language]);

  useEffect(() => {
    const previous = document.title;
    document.title = `${t('notFound.title')} — Higor Batista`;
    return () => {
      document.title = previous;
    };
  }, [t]);

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary text-text-primary">
      <NavigationBar activeSection={null} onNavigate={(section) => navigate(`/#${section}`)} onDownloadCV={openCV} />

      <main className="relative flex-1 flex items-center px-4 sm:px-6 pt-28 pb-16">
        <div className="absolute inset-0 bg-blueprint-grid pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-3xl mx-auto w-full">
          <p className="font-mono text-xs sm:text-sm text-accent-signal-text mb-3">{t('notFound.label')}</p>
          <h1 className="text-3xl sm:text-5xl font-display font-bold mb-6">{t('notFound.title')}</h1>
          <div className="font-mono text-xs sm:text-sm border border-line bg-bg-surface rounded-lg p-4 sm:p-5 mb-6 overflow-x-auto">
            <p className="text-text-secondary whitespace-nowrap">
              <span className="text-accent-signal-text">$</span> cd {pathname}
            </p>
            <p className="text-text-primary whitespace-nowrap">
              bash: cd: {pathname}: {t('notFound.terminal')}
            </p>
          </div>
          <p className="text-text-secondary mb-8">{t('notFound.text')}</p>
          <Link to="/" className={button('secondary')}>
            <ArrowLeft size={16} aria-hidden="true" /> {t('case.backHome')}
          </Link>
        </div>
      </main>

      <SiteFooter onOpenCV={openCV} />
      {cvPreview}
    </div>
  );
}
