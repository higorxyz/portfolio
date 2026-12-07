import { Fragment } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { useInView } from '../../hooks/useInView';
import { localizeText } from '../../config/caseStudies';

/**
 * Diagrama de arquitetura orientado a dados: camadas em ordem de fluxo,
 * lado a lado a partir de md (setas →) e empilhadas no celular (setas ↓).
 * Cada coluna tem a altura do próprio conteúdo, centralizada: esticar todas
 * até a mais alta deixava colunas de uma caixa quase vazias.
 * HTML/CSS com os tokens do tema, então acompanha claro/escuro.
 *
 * Ao entrar na tela, é "plotado" uma vez, na ordem do fluxo: cada camada
 * aparece, o conector até a próxima cresce e, no fim, um sinal laranja
 * atravessa os conectores (index.css, "Diagrama de arquitetura"). Sem
 * movimento, aparece pronto.
 */
export const ArchitectureDiagram = ({ diagram }) => {
  const { language } = useLanguage();
  const { layers } = diagram;
  const [ref, inView] = useInView({ threshold: 0.25 });
  // Nomes como "CleverBudget.Application" só quebram depois do ponto.
  const breakAtDots = (name) => name.replace(/\./g, '.​');

  return (
    <figure ref={ref} className={`arch ${inView ? 'is-in' : ''}`} style={{ '--arch-layers': layers.length }}>
    <div
      className="flex flex-col md:flex-row md:items-center"
      role="list"
    >
      {layers.map((layer, index) => (
        <Fragment key={layer.label.en}>
          <div
            role="listitem"
            className="arch-layer flex-1 min-w-0 border border-line rounded-lg bg-bg-surface p-3 sm:p-4"
            style={{ '--i': index }}
          >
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
            <div className="arch-link" style={{ '--i': index }} aria-hidden="true">
              <span className="arch-link-line" />
              <span className="arch-link-head" />
              <span className="arch-signal" />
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
