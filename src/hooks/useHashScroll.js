import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const MAX_WAIT_MS = 2500;
const USER_EVENTS = ['wheel', 'touchstart', 'keydown', 'mousedown'];

/**
 * Ao montar a home com um hash (ex.: vindo de /projetos/x → "/#contato"),
 * rola até a seção. A altura da página muda enquanto os dados do GitHub
 * carregam (skeletons viram cards), então reposiciona a cada frame por até
 * MAX_WAIT_MS — e para na hora em que o usuário rolar por conta própria.
 */
export const useHashScroll = (offset = 70) => {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return undefined;
    const id = decodeURIComponent(hash.slice(1));
    const start = performance.now();
    let frame;

    const tick = () => {
      const element = document.getElementById(id);
      if (element) {
        const top = element.getBoundingClientRect().top + window.scrollY - offset;
        if (Math.abs(window.scrollY - top) > 1) {
          window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
        }
      }
      if (performance.now() - start < MAX_WAIT_MS) {
        frame = requestAnimationFrame(tick);
      }
    };

    const stop = () => cancelAnimationFrame(frame);
    USER_EVENTS.forEach((event) => window.addEventListener(event, stop, { passive: true }));
    frame = requestAnimationFrame(tick);

    return () => {
      stop();
      USER_EVENTS.forEach((event) => window.removeEventListener(event, stop));
    };
  }, [hash, offset]);
};
