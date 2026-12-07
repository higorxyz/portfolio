import { useEffect, useRef, useState } from 'react';
import { motionEnabled } from '../utils/motionEnv';

/**
 * true a partir da primeira vez que o elemento aparece na tela (não volta a
 * false). Sem movimento (reduzir movimento, sem IntersectionObserver), já
 * começa true, para nada ficar escondido.
 */
export const useInView = ({ threshold = 0.4, rootMargin = '0px 0px -10% 0px' } = {}) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(
    () => !motionEnabled() || typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    if (inView) return undefined;
    const element = ref.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [inView, threshold, rootMargin]);

  return [ref, inView];
};
