import { useLayoutEffect, useRef } from 'react';

/**
 * Fundo que desliza até o botão marcado (aria-pressed="true") de um grupo.
 * Mede o botão antes da pintura e escreve posição e tamanho direto no
 * elemento; a transição só liga depois da primeira medida (data-ready), para
 * não entrar deslizando do canto. O CSS decide se há movimento (index.css,
 * "Filtro com fundo deslizante").
 * @param {React.RefObject<HTMLElement>} containerRef - grupo, com position: relative
 * @param {string} key - muda quando a seleção, os botões ou os textos mudam
 */
export const useSlidingPill = (containerRef, key) => {
  const pillRef = useRef(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const pill = pillRef.current;
    if (!container || !pill) return undefined;

    const place = () => {
      const active = container.querySelector('[aria-pressed="true"]');
      if (!active) {
        pill.style.opacity = '0';
        return;
      }
      pill.style.opacity = '1';
      pill.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
      pill.style.width = `${active.offsetWidth}px`;
      pill.style.height = `${active.offsetHeight}px`;
    };

    place();
    const frame = window.requestAnimationFrame(() => {
      pill.dataset.ready = 'true';
    });
    // Quebra de linha, fonte carregando ou troca de idioma mudam as medidas.
    const observer = new ResizeObserver(place);
    observer.observe(container);
    container.querySelectorAll('button').forEach((button) => observer.observe(button));

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [containerRef, key]);

  return pillRef;
};
