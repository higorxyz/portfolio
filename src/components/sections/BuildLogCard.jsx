import { useEffect, useMemo, useState } from 'react';
import { Circle } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useMotionEnabled } from '../../hooks/useMotionEnabled';
import { bootLogFrame, BUILD_LOG_PULSE, BUILD_LOG_NODE_AT } from '../../utils/motion';

// Mesma ideia do banner animado do README do GitHub (higorxyz/higorxyz,
// assets/header.svg): `$ whoami` com os papéis sendo digitados e o diagrama
// web → api → data com um sinal correndo pelo fio. Roda uma vez, como um
// boot, e para: nada aqui se move sozinho por mais de 5 s (WCAG 2.2.2).
const NODES = [
  { label: 'web', note: 'React · Next.js' },
  { label: 'api', note: '.NET · Node.js' },
  { label: 'data', note: 'PostgreSQL' }
];

const Caret = ({ hidden = false }) => (
  <span className={`${hidden ? 'invisible ' : ''}inline-block w-[0.55em] h-[1.1em] align-[-0.15em] ml-0.5 bg-accent-signal`} />
);

const finalFrame = (lines) => ({ texts: lines, active: -1, done: true });

/** Linhas digitadas uma vez em sequência; sem movimento, já completas. */
const useBootLog = (lines) => {
  const motionOk = useMotionEnabled();
  const [frame, setFrame] = useState(() => (motionOk ? bootLogFrame(lines, 0) : finalFrame(lines)));

  useEffect(() => {
    if (!motionOk) {
      setFrame(finalFrame(lines));
      return undefined;
    }
    const startedAt = performance.now();
    let id;
    const tick = () => {
      const next = bootLogFrame(lines, performance.now() - startedAt);
      setFrame(next);
      if (next.done) window.clearInterval(id);
    };
    id = window.setInterval(tick, 32);
    tick();
    return () => window.clearInterval(id);
  }, [lines, motionOk]);

  return frame;
};

export const BuildLogCard = () => {
  const { t } = useLanguage();
  const lines = useMemo(() => [t('hero.typed1'), t('hero.typed2'), t('hero.typed3')], [t]);
  const { texts, active, done } = useBootLog(lines);

  return (
    <div className="relative border border-line bg-bg-surface shadow-2xl">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-line font-mono text-xs text-text-secondary">
        <Circle size={9} fill="currentColor" className="text-accent-trace-text" aria-hidden="true" />
        <span>higorxyz / build-log</span>
        <span className="ml-auto text-accent-trace-text">ONLINE</span>
      </div>

      <div className="p-5 sm:p-6 font-mono text-xs sm:text-sm">
        <p className="text-text-secondary"><span className="text-accent-signal-text">$</span> whoami</p>
        {/* Cada linha tem uma cópia invisível na mesma célula do grid: a altura
            já é a final, então o card não cresce enquanto digita. O cursor fica
            na linha sendo digitada e, no fim, parado depois da última. */}
        <div className="mt-2 space-y-1" aria-hidden="true">
          {lines.map((line, index) => {
            const caretHere = index === active || (done && index === lines.length - 1);
            return (
              <p
                key={index}
                className={`grid break-words ${index === 0 ? 'text-sm sm:text-lg text-accent-signal-text' : 'text-xs sm:text-sm text-text-primary'}`}
              >
                <span className="invisible col-start-1 row-start-1">&gt; {line}<Caret /></span>
                <span className="col-start-1 row-start-1">
                  <span className="text-text-secondary">&gt; </span>
                  {texts[index]}
                  <Caret hidden={!caretHere} />
                </span>
              </p>
            );
          })}
        </div>
        <p className="sr-only">{lines.join('. ')}</p>

        <div role="img" aria-label={t('hero.diagramLabel')} className="mt-6">
          <div className="relative flex items-start justify-between">
            <div className="absolute top-7 left-10 right-10 sm:left-12 sm:right-12 h-px bg-line" aria-hidden="true">
              <span
                className="wire-pulse absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-accent-trace shadow-[0_0_10px_var(--color-accent-trace)]"
                style={{ animationDelay: `${BUILD_LOG_PULSE.delayMs}ms`, animationDuration: `${BUILD_LOG_PULSE.durationMs}ms` }}
              />
            </div>
            {NODES.map((node, index) => (
              <div key={node.label} className="relative flex flex-col items-center gap-2 w-20 sm:w-24">
                <div className="relative w-14 h-14 rounded-lg border border-line bg-bg-primary flex items-center justify-center">
                  <span className="text-xs text-text-secondary">{node.label}</span>
                  <span
                    className="node-lit absolute inset-0 rounded-lg border border-accent-trace shadow-[0_0_14px_var(--color-accent-trace-dim)]"
                    style={{ animationDelay: `${BUILD_LOG_PULSE.delayMs + BUILD_LOG_NODE_AT[index] * BUILD_LOG_PULSE.durationMs}ms` }}
                    aria-hidden="true"
                  />
                </div>
                <span className="text-[11px] text-text-secondary text-center leading-tight">{node.note}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-[11px] text-text-secondary">{t('hero.diagramCaption')}</p>
        </div>

      </div>
    </div>
  );
};
