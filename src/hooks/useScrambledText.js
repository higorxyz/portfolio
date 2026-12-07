import { useEffect, useRef, useState } from 'react';
import { scrambleFrame } from '../utils/motion';
import { motionEnabled } from '../utils/motionEnv';

/**
 * Quando `text` muda (troca de idioma), passa do texto antigo ao novo
 * embaralhando os caracteres da esquerda para a direita (scrambleFrame).
 * Sem movimento, troca na hora.
 * @returns {{ text: string, scrambling: boolean }}
 */
export const useScrambledText = (text, { durationMs = 300 } = {}) => {
  const [shown, setShown] = useState(text);
  const previous = useRef(text);

  useEffect(() => {
    const from = previous.current;
    previous.current = text;
    if (from === text) return undefined;
    if (!motionEnabled()) {
      setShown(text);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / durationMs);
      setShown(scrambleFrame(from, text, progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      setShown(text);
    };
  }, [text, durationMs]);

  return { text: shown, scrambling: shown !== text };
};
