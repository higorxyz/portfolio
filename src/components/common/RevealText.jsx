import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../utils/motion';

const STAGGER_MS = 70;

// Frase que acende palavra por palavra, uma vez, quando entra na tela (não
// fica presa à rolagem). O texto inteiro está no DOM o tempo todo: leitores
// de tela leem normalmente; só a opacidade muda. Com reduced motion, já
// nasce acesa.
export const RevealText = ({ text, as = 'p', className = '' }) => {
  const Tag = as;
  // Só espaços comuns: o espaço não separável (U+00A0) mantém "O" e "problema" juntos.
  const words = text.split(/[ \t\n]+/).filter(Boolean);
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (revealed || !ref.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setRevealed(true);
        observer.disconnect();
      }
    }, { threshold: 0.6 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [revealed]);

  return (
    <Tag ref={ref} className={className}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span
            className="reveal-word"
            style={{
              opacity: revealed ? 1 : 0.18,
              transitionDelay: revealed ? `${index * STAGGER_MS}ms` : '0ms'
            }}
          >
            {word}
          </span>
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </Tag>
  );
};
