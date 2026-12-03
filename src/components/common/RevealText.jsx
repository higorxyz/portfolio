import { useRef } from 'react';
import { useScrollProgress } from '../../hooks/useScrollProgress';
import { revealedCount } from '../../utils/motion';

const DIM = '0.18';

// Frase que acende palavra por palavra conforme a rolagem. O texto inteiro
// continua no DOM (leitores de tela leem normalmente); só a opacidade muda.
export const RevealText = ({ text, as = 'p', className = '' }) => {
  const Tag = as;
  const words = text.split(/\s+/).filter(Boolean);
  const spans = useRef([]);

  const ref = useScrollProgress((progress) => {
    const lit = revealedCount(progress, words.length);
    spans.current.forEach((span, index) => {
      if (span) span.style.opacity = index < lit ? '1' : DIM;
    });
  }, { start: 0.9, end: 0.45, key: text });

  return (
    <Tag ref={ref} className={className}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span
            ref={(el) => { spans.current[index] = el; }}
            className="reveal-word"
            style={{ opacity: DIM }}
          >
            {word}
          </span>
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </Tag>
  );
};
