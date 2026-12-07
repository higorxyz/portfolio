import { useEffect, useRef } from 'react';
import { modalStack } from './modalStack';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

// Hook compartilhado pelos modais (ProjectModal, ReadmeModal, CVPreviewModal):
// - Esc fecha o modal
// - Tab/Shift+Tab ficam presos dentro do modal (focus trap)
// - Foco vai pro primeiro elemento focável ao abrir
// - Foco volta pra quem abriu o modal ao fechar
// Com um modal sobre outro, só o de cima responde (ver modalStack). O
// onClose fica num ref: uma função inline nova a cada render não reabre o
// efeito (o que jogava o foco de volta pro primeiro botão).
export const useModalA11y = (isOpen, onClose) => {
  const containerRef = useRef(null);
  const previouslyFocused = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const token = modalStack.push();
    previouslyFocused.current = document.activeElement;

    const container = containerRef.current;
    const getFocusable = () =>
      container ? Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)) : [];

    const firstFocusable = getFocusable()[0];
    (firstFocusable || container)?.focus();

    const handleKeyDown = (event) => {
      if (!modalStack.isTop(token)) return;

      if (event.key === 'Escape') {
        onCloseRef.current?.();
        return;
      }

      if (event.key !== 'Tab' || !container) return;

      const items = getFocusable();
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      modalStack.remove(token);
      // Sem rolar: quem abriu está onde o visitante estava (e a paleta de
      // comandos pode estar levando-o para outro lugar logo em seguida).
      previouslyFocused.current?.focus?.({ preventScroll: true });
    };
  }, [isOpen]);

  return containerRef;
};
