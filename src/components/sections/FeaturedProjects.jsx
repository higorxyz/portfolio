import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Github, Sparkles } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { FEATURED_STUDIES, isWideFeatured } from '../../config/caseStudies';
import { ApiSampleCard } from '../case-study/ApiSampleCard';

// Antes de ir para o estudo de caso, a entrada atual do histórico passa a
// ser "/#projetos": o botão voltar do navegador cai de novo nesta seção
// (useHashScroll na home cuida da rolagem).
const rememberProjectsSection = () => {
  window.history.replaceState(window.history.state, '', '/#projetos');
};

export const FeaturedProjects = () => {
  const { t, language } = useLanguage();

  return (
    <div className="mb-10 sm:mb-14">
      <div className="flex items-center gap-2 mb-4 sm:mb-6">
        <Sparkles className="w-4 h-4 text-accent-signal-text" />
        <span className="font-mono text-xs sm:text-sm text-text-secondary uppercase tracking-wide">
          {t('featured.label')}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {FEATURED_STUDIES.map((study, index) => {
          // Total ímpar: o último card ocupa a linha inteira. A partir de lg a
          // imagem fica à esquerda e o texto à direita; abaixo disso, empilha
          // como os outros (no tablet a coluna de texto ficaria estreita).
          const wide = isWideFeatured(index, FEATURED_STUDIES.length);
          return (
            <article
              key={study.slug}
              className={`group relative border border-line bg-bg-surface rounded-lg overflow-hidden flex flex-col transition-colors hover:border-accent-trace/60 has-[h3_a:focus-visible]:ring-2 has-[h3_a:focus-visible]:ring-accent-signal ${wide ? 'md:col-span-2 lg:flex-row' : ''}`}
            >
              <div className={`aspect-[16/10] overflow-hidden border-b border-line bg-bg-primary ${wide ? 'lg:w-3/5 lg:shrink-0 lg:border-b-0 lg:border-r' : ''}`}>
                {study.cover ? (
                  <img
                    src={study.cover}
                    alt=""
                    width={1440}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                ) : (
                  <div className="h-full p-3 sm:p-6 flex items-center">
                    <div className="w-full">
                      <ApiSampleCard compact />
                    </div>
                  </div>
                )}
              </div>

              <div className={`p-5 sm:p-6 flex flex-col flex-1 ${wide ? 'lg:justify-center lg:p-8' : ''}`}>
                <p className="font-mono text-[11px] sm:text-xs text-accent-trace-text mb-2">{study.context[language]}</p>
                <h3 className="text-lg sm:text-xl font-bold text-text-primary mb-2">
                  {/* Link "esticado": o ::after cobre o card inteiro, então o card
                      todo é clicável sem aninhar os links secundários dentro dele. O anel de
                      foco fica no <article> (has-[...]), porque o overflow-hidden
                      dele cortaria um anel desenhado no ::after. */}
                  <Link
                    to={`/projetos/${study.slug}`}
                    onClick={rememberProjectsSection}
                    className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                  >
                    {study.title}
                  </Link>
                </h3>
                <p className={`text-sm text-text-secondary leading-relaxed mb-4 ${wide ? 'lg:flex-none' : 'flex-1'}`}>{study.tagline[language]}</p>

                <ul className="flex flex-wrap gap-1.5 mb-5">
                  {study.tech.slice(0, wide ? 6 : 4).map((tech) => (
                    <li
                      key={tech}
                      className="px-2 py-0.5 rounded border border-line font-mono text-[10px] sm:text-xs text-accent-trace-text"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-primary group-hover:text-accent-trace-text transition-colors">
                    {t('case.viewCaseStudy')}
                    <ArrowRight size={15} className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                  </span>
                  {study.demo && (
                    <a
                      href={study.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative z-10 inline-flex items-center gap-1.5 text-xs sm:text-sm text-text-secondary hover:text-accent-signal-text transition-colors"
                    >
                      <ExternalLink size={14} /> {t('featured.viewLive')}
                    </a>
                  )}
                  <a
                    href={study.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative z-10 inline-flex items-center gap-1.5 text-xs sm:text-sm text-text-secondary hover:text-text-primary transition-colors"
                  >
                    <Github size={14} /> {t('featured.viewCode')}
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
