import { useEffect, useRef, useState } from 'react';
import { nextSkeletonCheck, skeletonVisibility } from '../utils/loadingState';

/**
 * Fase de uma área que carrega: 'wait' (carregando, skeleton ainda
 * invisível, só reservando o espaço), 'skeleton' ou 'content'. O skeleton só
 * aparece se a carga passar de `delayMs` e, quando aparece, fica pelo menos
 * `minMs` (regra em utils/loadingState).
 * @param {boolean} loading
 */
export const useSkeletonGate = (loading, { delayMs = 200, minMs = 400 } = {}) => {
  const [visible, setVisible] = useState(false);
  const timing = useRef({ start: null, end: null });

  useEffect(() => {
    const t = timing.current;
    const now = performance.now();
    if (loading) {
      t.start = now;
      t.end = null;
    } else if (t.start === null) {
      return undefined; // os dados já estavam prontos na montagem
    } else {
      t.end = now;
    }

    const opts = { delayMs, minMs };
    let id;
    const schedule = (at) => {
      const wait = nextSkeletonCheck(t.start, t.end, at, opts);
      if (wait !== null) id = window.setTimeout(check, wait);
    };
    function check() {
      const at = performance.now();
      setVisible(skeletonVisibility(t.start, t.end, at, opts).visible);
      schedule(at);
    }
    // Verifica já, e não só no próximo timer: se a carga terminou depois do
    // tempo mínimo, não há timer pela frente e o skeleton tem de sair agora.
    check();
    return () => window.clearTimeout(id);
  }, [loading, delayMs, minMs]);

  if (visible) return 'skeleton';
  return loading ? 'wait' : 'content';
};
