import { useState, useCallback, useEffect, lazy, Suspense } from 'react';
import { OPEN_CV_EVENT } from '../features/command-palette/commands';

const CVPreviewModal = lazy(() =>
  import('../components/modals/CVPreviewModal').then((m) => ({ default: m.CVPreviewModal }))
);

/**
 * Botão "Ver Currículo" compartilhado entre a home e as páginas de projeto.
 * Retorna { openCV, cvPreview }: chame openCV no clique e renderize cvPreview.
 * O visualizador (pdf.js em canvas) funciona igual no celular e no desktop;
 * o download fica no botão dentro do modal. A paleta de comandos abre o
 * currículo pelo evento global OPEN_CV_EVENT.
 */
export const useCVPreview = () => {
  const [isOpen, setIsOpen] = useState(false);

  const openCV = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    window.addEventListener(OPEN_CV_EVENT, openCV);
    return () => window.removeEventListener(OPEN_CV_EVENT, openCV);
  }, [openCV]);

  const cvPreview = isOpen ? (
    <Suspense fallback={null}>
      <CVPreviewModal isOpen={isOpen} onClose={close} />
    </Suspense>
  ) : null;

  return { openCV, cvPreview };
};
