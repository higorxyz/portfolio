import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useInView } from '../../hooks/useInView';
import { textLink } from '../ui/buttons';
import { OPEN_PALETTE_EVENT } from '../../features/command-palette/commands';

const COMMIT = import.meta.env.VITE_BUILD_COMMIT || '';
const BUILD_DATE = import.meta.env.VITE_BUILD_DATE ? new Date(import.meta.env.VITE_BUILD_DATE) : null;
const REPO_URL = 'https://github.com/higorxyz/portfolio';
// Atalho da paleta de comandos como o sistema escreve: ⌘K no Mac, Ctrl K no resto.
const PALETTE_KEYS = /Mac|iPhone|iPad/.test(navigator.userAgentData?.platform || navigator.platform || '')
  ? '⌘K'
  : 'Ctrl K';

const readViewport = () => ({
  width: window.innerWidth,
  height: window.innerHeight,
  ratio: Math.round((window.devicePixelRatio || 1) * 100) / 100
});

/** Tamanho da janela, atualizado (no máximo uma vez por quadro) ao redimensionar. */
const useViewport = () => {
  const [viewport, setViewport] = useState(readViewport);
  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setViewport(readViewport());
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frame);
    };
  }, []);
  return viewport;
};

/**
 * Carimbo de desenho técnico: o commit e a data reais do build publicado e o
 * tamanho da janela de quem está vendo. Sinal honesto de que o site é mantido.
 */
const TitleBlock = () => {
  const { t, language } = useLanguage();
  const viewport = useViewport();
  const locale = language === 'en' ? 'en-US' : 'pt-BR';

  return (
    <p className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1 text-[11px] uppercase tracking-wider" aria-label={t('footer.build')}>
      {COMMIT && (
        <>
          <span>
            rev{' '}
            <a
              href={`${REPO_URL}/commit/${COMMIT}`}
              target="_blank"
              rel="noopener noreferrer"
              title={t('footer.commit')}
              className="text-text-primary hover:text-accent-trace-text transition-colors"
            >
              {COMMIT.slice(0, 7)}
            </a>
          </span>
          <span aria-hidden="true">·</span>
        </>
      )}
      {BUILD_DATE && (
        <>
          <span>
            deploy <time dateTime={BUILD_DATE.toISOString()} className="text-text-primary">{BUILD_DATE.toLocaleDateString(locale)}</time>
          </span>
          <span aria-hidden="true">·</span>
        </>
      )}
      <span title={t('footer.window')}>
        <span className="text-text-primary tabular-nums">{viewport.width}×{viewport.height}</span> @{viewport.ratio}x
      </span>
    </p>
  );
};

const LINKS = [
  { label: 'email', href: 'mailto:dev.higorxyz@gmail.com', external: false },
  { label: 'linkedin', href: 'https://www.linkedin.com/in/higorbatista', external: true },
  { label: 'github', href: 'https://github.com/higorxyz', external: true }
];

const linkClass = textLink(true);

// Rodapé que fecha a página no mesmo tom do card build-log do hero: um
// `echo` no terminal com o cursor, seguido dos links de contato. O cursor
// pisca algumas vezes quando o rodapé aparece e depois fica parado.
export const SiteFooter = ({ onOpenCV }) => {
  const { t } = useLanguage();
  const prompt = t('footer.prompt');
  const [promptRef, promptInView] = useInView({ threshold: 0.6 });

  return (
    <footer className="border-t border-line px-4 sm:px-6 pt-12 sm:pt-16 pb-6 sm:pb-8">
      <div className="max-w-7xl mx-auto">
        <div className="font-mono mb-8 sm:mb-10">
          <p className="text-xs sm:text-sm text-text-secondary mb-3">
            <span className="text-accent-signal-text">$</span> echo &quot;{prompt}&quot;
          </p>
          <p ref={promptRef} className="text-2xl sm:text-4xl md:text-5xl font-display font-bold text-text-primary leading-tight">
            {prompt}
            <span
              className={`${promptInView ? 'caret-blink ' : ''}inline-block w-[0.5em] h-[0.95em] align-[-0.1em] ml-2 bg-accent-signal`}
              aria-hidden="true"
            />
          </p>
        </div>

        <nav aria-label={t('footer.links')} className="flex flex-wrap gap-x-6 gap-y-2 mb-10 sm:mb-12">
          {LINKS.map(({ label, href, external }) => (
            <a
              key={label}
              href={href}
              className={linkClass}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {label} {external && <ArrowUpRight size={14} aria-hidden="true" />}
            </a>
          ))}
          {onOpenCV && (
            <button type="button" onClick={onOpenCV} className={linkClass}>
              {t('footer.cv')}
            </button>
          )}
        </nav>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-line font-mono text-xs text-text-secondary">
          <div className="flex flex-col items-center sm:items-start gap-1">
            <p>&copy; {new Date().getFullYear()} Higor Batista</p>
            <TitleBlock />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent(OPEN_PALETTE_EVENT))}
              aria-label={t('palette.open')}
              aria-keyshortcuts="Control+K Meta+K"
              className="inline-flex items-center gap-2 hover:text-text-primary transition-colors"
            >
              <kbd className="hidden sm:inline border border-line rounded px-1.5 py-0.5 text-[11px]">{PALETTE_KEYS}</kbd>
              {t('palette.short')}
            </button>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-text-primary transition-colors"
            >
              {t('footer.source')} ↗
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
