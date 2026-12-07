import { useCallback, useEffect, useRef } from 'react';
import { useBodyScrollLock } from './useBodyScrollLock';
import { useModalA11y } from './useModalA11y';
import { useOpenFromOrigin } from './useOpenFromOrigin';

/**
 * O que todo modal precisa: trava a rolagem da página, prende o foco, fecha
 * no Esc e anima a entrada e a saída a partir do botão de origem. Use
 * `requestClose` em todo caminho de fechar (botão, fundo, Esc já incluso):
 * ele anima a saída e só depois chama `onClose`.
 * @returns {{ containerRef: object, requestClose: () => void }}
 */
export const useModal = (isOpen, onClose) => {
  const requestCloseRef = useRef(() => onClose?.());
  const escape = useCallback(() => requestCloseRef.current(), []);

  useBodyScrollLock(isOpen);
  const containerRef = useModalA11y(isOpen, escape);
  const requestClose = useOpenFromOrigin(containerRef, isOpen, onClose);

  useEffect(() => {
    requestCloseRef.current = requestClose;
  }, [requestClose]);

  return { containerRef, requestClose };
};
