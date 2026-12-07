import { useEffect, useLayoutEffect, useRef } from 'react';
import { flipPlan } from '../utils/motion';
import { motionEnabled } from '../utils/motionEnv';
import { DURATION, EASING } from '../utils/motionTokens';

/** Posição de cada filho com data-flip-key, relativa ao container. */
const measure = (container) => {
  const origin = container.getBoundingClientRect();
  const positions = new Map();
  const elements = new Map();
  for (const element of container.querySelectorAll(':scope > [data-flip-key]')) {
    const rect = element.getBoundingClientRect();
    positions.set(element.dataset.flipKey, { left: rect.left - origin.left, top: rect.top - origin.top });
    elements.set(element.dataset.flipKey, element);
  }
  return { positions, elements };
};

/**
 * Reorganização animada de uma grade (técnica FLIP): quando `signature` muda
 * (ex.: lista filtrada), cada card que mudou de lugar desliza da posição
 * antiga até a nova, e os que acabaram de entrar crescem e aparecem. Os que
 * saíram somem na hora. Sem movimento, só mede (para a próxima vez).
 * @param {{ current: HTMLElement | null }} containerRef
 * @param {string} signature - muda quando a ordem ou o conjunto de cards muda
 */
export const useFlip = (containerRef, signature) => {
  const previous = useRef(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) {
      previous.current = null;
      return;
    }
    // Animação ainda rodando distorce a medida: termina tudo antes de medir.
    for (const element of container.querySelectorAll(':scope > [data-flip-key]')) {
      element.getAnimations().forEach((animation) => animation.cancel());
    }
    const { positions, elements } = measure(container);
    const before = previous.current;
    previous.current = positions;
    if (!motionEnabled()) return;

    const { moved, entered } = flipPlan(before, positions);
    moved.forEach(({ key, dx, dy }) => {
      elements.get(key).animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
        { duration: 300, easing: EASING.move }
      );
    });
    entered.forEach((key, index) => {
      elements.get(key).animate(
        [{ opacity: 0, transform: 'scale(0.94)' }, { opacity: 1, transform: 'none' }],
        // Filtrar é frequente: entrada curta e escalonamento total até ~150 ms.
        { duration: DURATION.base, delay: 40 + Math.min(index, 5) * 22, easing: EASING.out, fill: 'backwards' }
      );
    });
  }, [containerRef, signature]);

  // A grade muda de forma ao redimensionar a janela: atualiza as posições
  // guardadas sem animar, para o próximo filtro partir do lugar certo.
  useEffect(() => {
    const update = () => {
      if (containerRef.current) previous.current = measure(containerRef.current).positions;
    };
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [containerRef]);
};
