import { sectionNumber } from '../../config/sections';
import { RevealHeading } from './RevealHeading';

// Cabeçalho das seções da home, na gramática das páginas de estudo de caso:
// "NN /" em mono, título em mono, sem ícone decorativo. Revela-se ao rolar.
export const SectionHeader = ({ id, title, subtitle, children, className = 'mb-8 sm:mb-10' }) => (
  <RevealHeading
    number={sectionNumber(id)}
    title={title}
    className={className}
    numberClassName="font-mono text-xs sm:text-sm text-accent-signal-text mb-2"
    titleClassName="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-text-primary"
    rule
    subtitle={subtitle}
    subtitleClassName="mt-4 text-text-secondary text-sm sm:text-base max-w-2xl leading-relaxed"
  >
    {children}
  </RevealHeading>
);
