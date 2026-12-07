import { useEffect, useRef, useState } from 'react';

/**
 * Botão "copiar": ao copiar, a confirmação ("copiado ✓") sobe por dentro do
 * botão por um instante. O aviso para leitor de tela fica numa região
 * "status" ao lado. Sem acesso à área de transferência, cai em `fallbackHref`.
 */
export const CopyButton = ({ text, label, doneLabel, fallbackHref }) => {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      if (fallbackHref) window.location.href = fallbackHref;
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="relative grid overflow-hidden rounded-md border border-line px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary hover:text-text-primary hover:border-accent-signal transition-[color,border-color,transform] active:scale-[0.96] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-signal focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
      >
        {/* Os dois rótulos ocupam a mesma célula da grade: o botão fica com a
            largura do maior e nada quebra linha quando a confirmação sobe. */}
        <span className={`col-start-1 row-start-1 text-center whitespace-nowrap transition-transform duration-300 ease-out ${copied ? '-translate-y-[150%]' : ''}`}>{label}</span>
        <span
          aria-hidden="true"
          className={`col-start-1 row-start-1 -mx-2.5 -my-1 px-2.5 py-1 text-center whitespace-nowrap bg-accent-trace text-on-accent transition-transform duration-300 ease-out ${
            copied ? 'translate-y-0' : 'translate-y-full'
          }`}
        >
          {doneLabel} ✓
        </span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">{copied ? doneLabel : ''}</span>
    </>
  );
};
