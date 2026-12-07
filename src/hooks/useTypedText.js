import { useEffect, useRef, useState } from 'react';
import { typingSteps } from '../utils/motion';
import { motionEnabled } from '../utils/motionEnv';

/**
 * Mostra `target` como se fosse digitado: quando ele muda, apaga até o
 * prefixo em comum e digita o resto (typingSteps). Uma mudança no meio da
 * digitação recomeça a partir do que está na tela. Sem movimento, troca na hora.
 * @returns {{ text: string, typing: boolean }}
 */
export const useTypedText = (target, { initial = target, typeMs = 45, deleteMs = 22, startDelayMs = 0 } = {}) => {
  const [text, setText] = useState(initial);
  const [typing, setTyping] = useState(false);
  const textRef = useRef(initial);

  useEffect(() => {
    if (!motionEnabled()) {
      textRef.current = target;
      setText(target);
      setTyping(false);
      return undefined;
    }
    const steps = typingSteps(textRef.current, target);
    if (!steps.length) return undefined;

    let index = 0;
    let timer;
    const next = () => {
      const value = steps[index];
      const deleting = value.length < textRef.current.length;
      textRef.current = value;
      setText(value);
      index += 1;
      if (index < steps.length) {
        timer = setTimeout(next, deleting ? deleteMs : typeMs);
      } else {
        timer = setTimeout(() => setTyping(false), 600);
      }
    };
    setTyping(true);
    timer = setTimeout(next, startDelayMs);
    return () => clearTimeout(timer);
  }, [target, typeMs, deleteMs, startDelayMs]);

  return { text, typing };
};
