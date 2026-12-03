import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Circle } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { typewriterFrame, prefersReducedMotion } from '../../utils/motion';

// Mesma ideia do banner animado do README do GitHub (higorxyz/higorxyz,
// assets/header.svg): `$ whoami` com os papéis sendo digitados e o diagrama
// web → api → data com um sinal correndo pelo fio.
const NODES = [
  { label: 'web', note: 'React · Next.js' },
  { label: 'api', note: '.NET · Node.js' },
  { label: 'data', note: 'PostgreSQL' }
];
// Atrasos em que o pulso chega em cada nó (ver .wire-pulse em index.css).
const NODE_DELAYS = ['0s', '1.2s', '2.4s'];

const Caret = ({ blink = false }) => (
  <span className={`${blink ? 'caret-blink ' : ''}inline-block w-[0.55em] h-[1.1em] align-[-0.15em] ml-0.5 bg-accent-signal`} />
);

const useTypewriter = (lines) => {
  const reduced = useMemo(() => prefersReducedMotion(), []);
  const [frame, setFrame] = useState(() => ({ index: 0, text: reduced ? lines[0] : '' }));

  useEffect(() => {
    if (reduced) {
      setFrame({ index: 0, text: lines[0] });
      return undefined;
    }
    const startedAt = performance.now();
    const tick = () => {
      const next = typewriterFrame(lines, performance.now() - startedAt);
      setFrame((prev) => (prev.text === next.text && prev.index === next.index ? prev : next));
    };
    tick();
    const id = window.setInterval(tick, 50);
    return () => window.clearInterval(id);
  }, [lines, reduced]);

  return frame;
};

export const BuildLogCard = () => {
  const { t } = useLanguage();
  const lines = useMemo(() => [t('hero.typed1'), t('hero.typed2'), t('hero.typed3')], [t]);
  const { text } = useTypewriter(lines);
  const longest = lines.reduce((a, b) => (b.length > a.length ? b : a), '');

  return (
    <div className="relative border border-line bg-bg-surface shadow-2xl">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-line font-mono text-xs text-text-secondary">
        <Circle size={9} fill="currentColor" className="text-accent-trace-text" aria-hidden="true" />
        <span>higorxyz / build-log</span>
        <span className="ml-auto text-accent-trace-text">ONLINE</span>
      </div>

      <div className="p-5 sm:p-6 font-mono text-xs sm:text-sm">
        <p className="text-text-secondary"><span className="text-accent-signal-text">$</span> whoami</p>
        {/* A linha mais longa fica invisível na mesma célula do grid: a altura é
            sempre a dela, então o card não muda de tamanho enquanto digita. */}
        <p className="mt-2 grid text-sm sm:text-lg text-accent-signal-text break-words" aria-hidden="true">
          <span className="invisible col-start-1 row-start-1">
            &gt; {longest}<Caret />
          </span>
          <span className="col-start-1 row-start-1">
            <span className="text-text-secondary">&gt; </span>
            {text}
            <Caret blink />
          </span>
        </p>
        <p className="sr-only">{lines.join('. ')}</p>

        <div role="img" aria-label={t('hero.diagramLabel')} className="mt-6">
          <div className="relative flex items-start justify-between">
            <div className="absolute top-7 left-10 right-10 sm:left-12 sm:right-12 h-px bg-line" aria-hidden="true">
              <span className="wire-pulse absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-accent-trace shadow-[0_0_10px_var(--color-accent-trace)]" />
            </div>
            {NODES.map((node, index) => (
              <div key={node.label} className="relative flex flex-col items-center gap-2 w-20 sm:w-24">
                <div className="relative w-14 h-14 rounded-lg border border-line bg-bg-primary flex items-center justify-center">
                  <span className="text-xs text-text-secondary">{node.label}</span>
                  <span
                    className="node-lit absolute inset-0 rounded-lg border border-accent-trace shadow-[0_0_14px_var(--color-accent-trace-dim)]"
                    style={{ animationDelay: NODE_DELAYS[index] }}
                    aria-hidden="true"
                  />
                </div>
                <span className="text-[10px] text-text-secondary text-center leading-tight">{node.note}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-[11px] text-text-secondary">{t('hero.diagramCaption')}</p>
        </div>

        <div className="mt-5 pt-4 border-t border-line flex items-center justify-between text-xs">
          <span className="text-text-secondary">{t('hero.availability')}</span>
          <ArrowUpRight size={16} className="text-accent-signal-text" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
};
