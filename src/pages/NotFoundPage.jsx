import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

export default function NotFoundPage() {
  const { t } = useLanguage();

  useEffect(() => {
    const previous = document.title;
    document.title = `${t('case.notFoundTitle')} — Higor Batista`;
    return () => {
      document.title = previous;
    };
  }, [t]);

  return (
    <main className="min-h-screen bg-bg-primary text-text-primary flex items-center justify-center px-6">
      <div className="absolute inset-0 bg-blueprint-grid pointer-events-none" aria-hidden="true" />
      <div className="relative max-w-md text-center">
        <p className="font-mono text-xs text-accent-signal-text mb-3">404 / NOT FOUND</p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold mb-3">{t('case.notFoundTitle')}</h1>
        <p className="text-text-secondary mb-8">{t('case.notFoundText')}</p>
        <Link
          to="/#projetos"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-line bg-bg-surface font-semibold text-sm hover:border-accent-signal transition-colors"
        >
          <ArrowLeft size={16} /> {t('case.backHome')}
        </Link>
      </div>
    </main>
  );
}
