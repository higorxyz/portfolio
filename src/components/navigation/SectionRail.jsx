import { useLanguage } from '../../hooks/useLanguage';
import { SECTIONS } from '../../config/sections';

// Barra lateral de seções (só em telas largas): um ponto por seção e o nome
// da seção atual escrito na vertical, no estilo "NN / NOME" dos cabeçalhos.
// Estreita de propósito (~24px) e só a partir de 1320px, onde sobra margem
// fora do max-w-7xl para ela não encostar no conteúdo.
export const SectionRail = ({ activeSection, onNavigate }) => {
  const { t } = useLanguage();
  const active = SECTIONS.find((section) => section.id === activeSection) ?? SECTIONS[0];

  return (
    <nav
      aria-label={t('nav.sections')}
      className="fixed right-2 2xl:right-5 top-1/2 -translate-y-1/2 z-40 hidden min-[1320px]:flex flex-col items-center gap-5"
    >
      <span
        key={active.id}
        aria-hidden="true"
        className="rail-label font-mono text-[11px] tracking-[0.2em] uppercase text-accent-signal-text [writing-mode:vertical-rl] rotate-180 select-none"
      >
        {active.number} / {t(active.navKey)}
      </span>

      <ul className="relative flex flex-col items-center gap-2 before:absolute before:inset-y-2 before:left-1/2 before:-translate-x-1/2 before:w-px before:bg-line">
        {SECTIONS.map((section) => {
          const isActive = section.id === active.id;
          const label = `${section.number} ${t(section.navKey)}`;
          return (
            <li key={section.id}>
              <button
                type="button"
                onClick={() => onNavigate(section.id)}
                aria-label={label}
                aria-current={isActive ? 'true' : undefined}
                className="group relative w-6 h-6 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-signal"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-2.5 h-2.5 bg-accent-signal shadow-[0_0_0_4px_var(--color-accent-signal-dim)]'
                      : 'w-1.5 h-1.5 bg-text-secondary/60 group-hover:bg-accent-trace'
                  }`}
                />
                <span className="absolute right-full mr-2 px-2 py-1 rounded border border-line bg-bg-surface font-mono text-[11px] uppercase tracking-wider text-text-primary whitespace-nowrap opacity-0 translate-x-1 pointer-events-none transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0">
                  {label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
