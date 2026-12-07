import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { originTransform } from '../utils/motion';
import { motionEnabled } from '../utils/motionEnv';
import { takeRecentOrigin } from '../utils/openOrigin';
import { DURATION, EASING } from '../utils/motionTokens';

const OPEN_FROM_ORIGIN_MS = 280;
const OPEN_MS = 220;
const CLOSE_MS = 180;

/** Retângulo atual da origem (o botão pode ter mudado de lugar), ou o guardado. */
const originRect = (origin) => {
  if (!origin) return null;
  if (origin.element?.isConnected) {
    const rect = origin.element.getBoundingClientRect();
    if (rect.width > 0) return rect;
  }
  return origin.rect;
};

/**
 * Ao abrir, o painel do modal cresce a partir do botão que o abriu (se houve
 * um clique há pouco); sem origem, entra com uma leve escala. Devolve
 * `requestClose`: faz o caminho de volta até o botão (mais rápido que a
 * entrada) e só então chama `onClose`, que desmonta o modal. Sem movimento,
 * entra e sai só com opacidade.
 */
export const useOpenFromOrigin = (ref, isOpen, onClose) => {
  const originRef = useRef(null);
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    closingRef.current = false;
    const element = ref.current;
    const origin = takeRecentOrigin();
    originRef.current = origin;
    if (!element || typeof element.animate !== 'function') return;
    if (!motionEnabled()) {
      element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DURATION.fast, easing: 'ease' });
      return;
    }
    const target = element.getBoundingClientRect();
    const rect = originRect(origin);
    if (rect && target.width > 0) {
      const { dx, dy, scale } = originTransform(rect, target);
      element.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0 },
          { transform: 'none', opacity: 1 }
        ],
        { duration: OPEN_FROM_ORIGIN_MS, easing: EASING.out }
      );
    } else {
      element.animate(
        [{ transform: 'scale(0.96)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: OPEN_MS, easing: EASING.out }
      );
    }
  }, [ref, isOpen]);

  return useCallback(() => {
    if (closingRef.current) return;
    const close = () => onCloseRef.current?.();
    const element = ref.current;
    if (!element || typeof element.animate !== 'function') {
      close();
      return;
    }
    closingRef.current = true;
    const motion = motionEnabled();
    const duration = motion ? CLOSE_MS : DURATION.fast;
    let keyframes = [{ opacity: 1 }, { opacity: 0 }];
    if (motion) {
      const target = element.getBoundingClientRect();
      const rect = originRect(originRef.current);
      const end = rect && target.width > 0
        ? (({ dx, dy, scale }) => `translate(${dx}px, ${dy}px) scale(${scale})`)(originTransform(rect, target))
        : 'scale(0.96)';
      keyframes = [{ transform: 'none', opacity: 1 }, { transform: end, opacity: 0 }];
    }
    // Uma entrada ainda rodando é trocada pela saída.
    element.getAnimations().forEach((animation) => animation.cancel());
    const animation = element.animate(keyframes, { duration, easing: EASING.exit, fill: 'forwards' });
    element.closest('[data-modal-backdrop]')?.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration, easing: 'ease', fill: 'forwards' }
    );
    animation.finished.catch(() => {}).then(close);
  }, [ref]);
};
