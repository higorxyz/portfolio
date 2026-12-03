import { useRef } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { useScrollProgress } from '../../hooks/useScrollProgress';

// Rodapé com o nome gigante em mono vazado, que preenche de laranja da
// esquerda para a direita conforme o fim da página chega (--fill, ver
// .wordmark em index.css). Decorativo: o nome também está no copyright.
export const SiteFooter = () => {
  const { t } = useLanguage();
  const markRef = useRef(null);

  const footerRef = useScrollProgress((progress) => {
    markRef.current?.style.setProperty('--fill', `${(progress * 100).toFixed(1)}%`);
  }, { start: 1.2, end: 1 });

  return (
    <footer ref={footerRef} className="border-t border-line pt-10 sm:pt-14 pb-6 sm:pb-8 px-4 sm:px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <p
          ref={markRef}
          aria-hidden="true"
          className="wordmark font-display font-bold leading-none whitespace-nowrap select-none text-[clamp(1.75rem,11.2vw,9.25rem)] tracking-tight mb-6 sm:mb-8"
        >
          HIGOR BATISTA
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-text-secondary text-xs sm:text-sm">
          <p>{t('footer.made')}</p>
          <p>&copy; {new Date().getFullYear()} Higor Batista. {t('footer.rights')}</p>
        </div>
      </div>
    </footer>
  );
};
