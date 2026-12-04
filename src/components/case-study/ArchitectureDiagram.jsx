import { Fragment } from 'react';
import { ArrowRight, ArrowDown } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { localizeText } from '../../config/caseStudies';

/**
 * Diagrama de arquitetura orientado a dados: camadas em ordem de fluxo,
 * lado a lado a partir de md (setas →) e empilhadas no celular (setas ↓).
 * Cada coluna tem a altura do próprio conteúdo, centralizada: esticar todas
 * até a mais alta deixava colunas de uma caixa quase vazias.
 * HTML/CSS com os tokens do tema, então acompanha claro/escuro.
 */
export const ArchitectureDiagram = ({ diagram }) => {
  const { language } = useLanguage();
  const { layers } = diagram;
  // Nomes como "CleverBudget.Application" só quebram depois do ponto.
  const breakAtDots = (name) => name.replace(/\./g, '.​');

  return (
    <figure>
    <div
      className="flex flex-col md:flex-row md:items-center gap-2 md:gap-0"
      role="list"
    >
      {layers.map((layer, index) => (
        <Fragment key={layer.label.en}>
          <div role="listitem" className="flex-1 min-w-0 border border-line rounded-lg bg-bg-surface p-3 sm:p-4">
            <p className="font-mono text-[11px] uppercase tracking-wide text-accent-signal-text mb-3">
              {String(index + 1).padStart(2, '0')} / {layer.label[language]}
            </p>
            <ul className="space-y-2">
              {layer.nodes.map((node) => (
                <li key={localizeText(node.name, 'en')} className="border border-line rounded-md bg-bg-primary px-3 py-2">
                  <p className="text-sm font-semibold text-text-primary">{breakAtDots(localizeText(node.name, language))}</p>
                  {node.note && (
                    <p className="text-xs text-text-secondary mt-0.5 break-words">{node.note[language]}</p>
                  )}
                </li>
              ))}
            </ul>
          </div>
          {index < layers.length - 1 && (
            <div className="flex items-center justify-center text-accent-trace-text md:px-1.5" aria-hidden="true">
              <ArrowDown size={18} className="md:hidden" />
              <ArrowRight size={18} className="hidden md:block" />
            </div>
          )}
        </Fragment>
      ))}
    </div>
    {diagram.caption && (
      <figcaption className="mt-3 text-xs sm:text-sm text-text-secondary">{diagram.caption[language]}</figcaption>
    )}
    </figure>
  );
};
