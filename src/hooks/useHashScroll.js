import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// Reposiciona até os dados da página carregarem (`ready`) e mais um pouco
// para o layout assentar, nunca além de MAX_WAIT_MS.
const SETTLE_MS = 600;
const MAX_WAIT_MS = 8000;
const USER_EVENTS = ['wheel', 'touchstart', 'keydown', 'mousedown'];

/**
 * Ao montar a home com um hash (ex.: vindo de /projetos/x → "/#contato"),
 * rola até a seção. A altura da página muda enquanto os dados do GitHub
 * carregam (skeletons viram cards), então reposiciona a cada frame até
 * `ready` virar true e o layout assentar — e para na hora em que o usuário
 * rolar por conta própria. O id do hash é decodificado com segurança: um
 * hash malformado (ex.: "#%") é ignorado em vez de derrubar a página.
 */
export const safeHashId = (hash) => {
  const raw = hash.replace(/^#/, '');
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};

export const useHashScroll = (offset = 70, ready = true) => {
  const { hash } = useLocation();
  const readyRef = useRef(ready);
  const readyAtRef = useRef(ready ? 0 : null);

  useEffect(() => {
    readyRef.current = ready;
    if (ready && readyAtRef.current === null) readyAtRef.current = performance.now();
  }, [ready]);

  useEffect(() => {
    if (!hash) return undefined;
    const id = safeHashId(hash);
    const start = performance.now();
    let frame;

    const tick = () => {
      const element = document.getElementById(id);
      if (element) {
        const top = element.getBoundingClientRect().top + window.scrollY - offset;
        if (Math.abs(window.scrollY - top) > 1) {
          window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
        }
      }
      const now = performance.now();
      const settled = readyRef.current && now - Math.max(start, readyAtRef.current ?? now) >= SETTLE_MS;
      if (!settled && now - start < MAX_WAIT_MS) {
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
