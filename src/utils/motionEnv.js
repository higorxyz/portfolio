import { prefersReducedMotion } from './motion';

// A classe `motion-ok` no <html> liga os estados iniciais das animações
// (título escondido atrás da máscara, etc.). Ela só é posta pelo JS e só se o
// sistema não pede menos movimento: sem JS, ou na página pré-renderizada antes
// de carregar, o conteúdo aparece normalmente. Se a preferência mudar durante a
// visita, a classe acompanha e quem assinou (subscribeMotion) é avisado.

const QUERY = '(prefers-reduced-motion: reduce)';
const listeners = new Set();
let watching = false;

const apply = () => {
  document.documentElement.classList.toggle('motion-ok', !prefersReducedMotion());
  listeners.forEach((listener) => listener());
};

export const enableMotionClass = () => {
  if (typeof document === 'undefined') return;
  apply();
  if (!watching && typeof window.matchMedia === 'function') {
    watching = true;
    // Forma explícita ": reduce": há navegador que não avisa a mudança na forma sem valor.
    window.matchMedia(QUERY).addEventListener?.('change', apply);
  }
};

export const motionEnabled = () =>
  typeof document !== 'undefined' && document.documentElement.classList.contains('motion-ok');

/** Avisa quando o movimento liga ou desliga. Devolve a função que cancela. */
export const subscribeMotion = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
