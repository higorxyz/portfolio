import { useState, useCallback, lazy, Suspense } from 'react';
import { useLanguage } from './useLanguage';
import { CV_FILES } from '../config';

const CVPreviewModal = lazy(() =>
  import('../components/modals/CVPreviewModal').then((m) => ({ default: m.CVPreviewModal }))
);

/**
 * Botão "Ver Currículo" compartilhado entre a home e as páginas de projeto.
 * Retorna { openCV, cvPreview }: chame openCV no clique e renderize cvPreview.
 */
export const useCVPreview = () => {
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const openCV = useCallback(() => {
    // <iframe> de PDF é inconsistente em navegador mobile (muitos só
    // baixam em vez de exibir) — abaixo do breakpoint md, pula direto
    // pro download em vez de tentar o preview.
    if (window.matchMedia('(max-width: 767px)').matches) {
      const cv = CV_FILES[language] || CV_FILES.pt;
      const link = document.createElement('a');
      link.href = cv.path;
      link.download = cv.fileName;
      link.click();
      return;
    }
    setIsOpen(true);
  }, [language]);

  const close = useCallback(() => setIsOpen(false), []);

  const cvPreview = isOpen ? (
    <Suspense fallback={null}>
      <CVPreviewModal isOpen={isOpen} onClose={close} />
    </Suspense>
  ) : null;

  return { openCV, cvPreview };
};
