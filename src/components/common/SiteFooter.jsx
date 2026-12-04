import { useLanguage } from '../../hooks/useLanguage';

const LINKS = [
  { label: 'email', href: 'mailto:dev.higorxyz@gmail.com', external: false },
  { label: 'linkedin', href: 'https://www.linkedin.com/in/higorbatista', external: true },
  { label: 'github', href: 'https://github.com/higorxyz', external: true }
];

const linkClass =
  'inline-flex items-center px-3 py-1.5 rounded border border-line font-mono text-xs sm:text-sm text-text-secondary hover:text-text-primary hover:border-accent-signal transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-signal';

// Rodapé que fecha a página no mesmo tom do card build-log do hero: um
// `echo` no terminal com o cursor piscando, seguido dos links de contato.
export const SiteFooter = ({ onOpenCV }) => {
  const { t } = useLanguage();
  const prompt = t('footer.prompt');

  return (
    <footer className="border-t border-line px-4 sm:px-6 pt-12 sm:pt-16 pb-6 sm:pb-8">
      <div className="max-w-7xl mx-auto">
        <div className="font-mono mb-8 sm:mb-10">
          <p className="text-xs sm:text-sm text-text-secondary mb-3">
            <span className="text-accent-signal-text">$</span> echo &quot;{prompt}&quot;
          </p>
          <p className="text-2xl sm:text-4xl md:text-5xl font-display font-bold text-text-primary leading-tight">
            {prompt}
            <span
              className="caret-blink inline-block w-[0.5em] h-[0.95em] align-[-0.1em] ml-2 bg-accent-signal"
              aria-hidden="true"
            />
          </p>
        </div>

        <nav aria-label={t('footer.links')} className="flex flex-wrap gap-2 sm:gap-3 mb-10 sm:mb-12">
          {LINKS.map(({ label, href, external }) => (
            <a
              key={label}
              href={href}
              className={linkClass}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              [ {label} ]
            </a>
          ))}
          {onOpenCV && (
            <button type="button" onClick={onOpenCV} className={linkClass}>
              [ {t('footer.cv')} ]
            </button>
          )}
        </nav>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-6 border-t border-line font-mono text-xs text-text-secondary">
          <p>&copy; {new Date().getFullYear()} Higor Batista</p>
          <a
            href="https://github.com/higorxyz/portfolio"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-text-primary transition-colors"
          >
            {t('footer.source')} ↗
          </a>
        </div>
      </div>
    </footer>
  );
};
