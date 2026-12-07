// Lembra qual botão/link foi acionado por último (clique ou Enter/Espaço) e
// quando, para um modal que abre logo em seguida "nascer" dele
// (useOpenFromOrigin). Escuta na fase de captura, antes de qualquer handler.

let last = null;

const record = (event) => {
  const element = event.target?.closest?.('button, a, [role="button"]');
  if (!element) return;
  last = { element, rect: element.getBoundingClientRect(), at: performance.now() };
};

const onKey = (event) => {
  if (event.key === 'Enter' || event.key === ' ') record(event);
};

let installed = false;
export const installOpenOriginTracker = () => {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  document.addEventListener('pointerdown', record, true);
  document.addEventListener('keydown', onKey, true);
};

/**
 * O último botão acionado ({ element, rect }), se foi há pouco; consome o
 * registro. O elemento serve para medir de novo na hora de fechar.
 */
export const takeRecentOrigin = (maxAgeMs = 2500) => {
  const origin = last;
  last = null;
  if (!origin || performance.now() - origin.at > maxAgeMs) return null;
  return { element: origin.element, rect: origin.rect };
};
