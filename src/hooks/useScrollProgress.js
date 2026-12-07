import { useEffect, useRef } from 'react';
import { scrollProgress } from '../utils/motion';
import { useMotionEnabled } from './useMotionEnabled';

/**
 * Chama `onProgress(p)` (p de 0 a 1, ver scrollProgress) a cada frame de
 * rolagem em que o valor muda. Não usa estado do React: quem chama escreve o
 * estilo direto no DOM, sem re-render durante a rolagem.
 * Com reduced motion, chama uma vez com 1 (estado final) e não escuta nada.
 * `key`: quando muda (ex.: texto trocado de idioma), mede e aplica de novo.
 * `enabled: false` desliga tudo (quem chama resolve de outro jeito, ex.: CSS).
 *
 * @returns ref para o elemento medido
 */
export const useScrollProgress = (onProgress, { start, end, key, enabled = true } = {}) => {
  const ref = useRef(null);
  const callbackRef = useRef(onProgress);
  callbackRef.current = onProgress;
  const motionOk = useMotionEnabled();

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return undefined;

    if (!motionOk) {
      callbackRef.current(1);
      return undefined;
    }

    let last = -1;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const p = scrollProgress(rect.top, rect.height, window.innerHeight, { start, end });
      if (p !== last) {
        last = p;
        callbackRef.current(p);
      }
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [start, end, key, motionOk, enabled]);

  return ref;
};
