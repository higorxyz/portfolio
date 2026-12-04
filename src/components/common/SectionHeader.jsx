import { sectionNumber } from '../../config/sections';

// Cabeçalho das seções da home, na gramática das páginas de estudo de caso:
// "NN /" em mono, título em mono, sem ícone decorativo.
export const SectionHeader = ({ id, title, subtitle, children, className = 'mb-8 sm:mb-10' }) => (
  <div className={className}>
    <p className="font-mono text-xs sm:text-sm text-accent-signal-text mb-2">{sectionNumber(id)} /</p>
    <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-text-primary">{title}</h2>
    {subtitle && (
      <p className="mt-3 text-text-secondary text-sm sm:text-base max-w-2xl leading-relaxed">{subtitle}</p>
    )}
    {children}
  </div>
);
