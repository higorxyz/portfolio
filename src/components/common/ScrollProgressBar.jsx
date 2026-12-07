import { useEffect, useRef } from 'react';
import { supportsScrollTimeline } from '../../utils/scrollTimeline';

// Barra de progresso da página. Com suporte a animation-timeline, é só CSS
// (.scroll-progress em index.css, roda fora da thread principal). Sem
// suporte, o JS atualiza transform: scaleX a cada quadro de rolagem, direto
// no elemento, sem re-render.
const CSS_DRIVEN = supportsScrollTimeline();

export const ScrollProgressBar = () => {
  const barRef = useRef(null);

  useEffect(() => {
    if (CSS_DRIVEN) return undefined;
    let ticking = false;

    const update = () => {
      if (!barRef.current) return;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = totalHeight > 0 ? Math.min(Math.max(window.scrollY / totalHeight, 0), 1) : 0;
      barRef.current.style.transform = `scaleX(${progress})`;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          update();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      ref={barRef}
      className="scroll-progress fixed top-0 left-0 right-0 h-[2.5px] z-[100] bg-accent-signal origin-left pointer-events-none will-change-transform"
      style={CSS_DRIVEN ? undefined : { transform: 'scaleX(0)' }}
      aria-hidden="true"
    />
  );
};
