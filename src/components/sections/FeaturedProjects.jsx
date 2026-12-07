import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ExternalLink, Github } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { textLink } from '../ui/buttons';
import { FEATURED_STUDIES, isWideFeatured } from '../../config/caseStudies';
import { ApiSampleCard } from '../case-study/ApiSampleCard';
import { stackCover } from '../../utils/motion';
import { motionEnabled, subscribeMotion } from '../../utils/motionEnv';
import { canTransition, isPlainClick, transitionToCaseStudy } from '../../utils/pageTransition';
import { loadCaseStudyPage } from '../../pages/caseStudyLoader';
import { trackSpotlight } from '../../utils/spotlight';

// Pilha (a partir de lg): cada card gruda abaixo da navbar, 16px abaixo do
// anterior, e o próximo sobe por cima dele.
const STACK_QUERY = '(min-width: 1024px)';
const STACK_TOP = 88;
const STACK_STEP = 16;

// Antes de ir para o estudo de caso, a entrada atual do histórico passa a
// ser "/#projetos": o botão voltar do navegador cai de novo nesta seção
// (useHashScroll na home cuida da rolagem).
const rememberProjectsSection = () => {
  window.history.replaceState(window.history.state, '', '/#projetos');
};

/**
 * Enquanto o próximo card sobe por cima, o de baixo encolhe e escurece um
 * pouco (stackCover). Escreve o estilo direto no elemento a cada quadro de
 * rolagem; abaixo de lg, ou ao desmontar, limpa. Só transform e opacity (no
 * compositor): o escurecer é uma camada preta por cima do card
 * ([data-stack-shade]), com opacidade 1 − brilho. Sem movimento, só escurece.
 */
const shadeOf = (card) => card.querySelector(':scope > [data-stack-shade]');

const useStackedCards = (cardRefs) => {
  useEffect(() => {
    const media = window.matchMedia(STACK_QUERY);
    let frame = null;

    const clear = (card) => {
      card.style.transform = '';
      const shade = shadeOf(card);
      if (shade) shade.style.opacity = '';
    };
    const reset = () => {
      cardRefs.current.forEach((card) => card && clear(card));
    };

    const update = () => {
      frame = null;
      if (!media.matches) {
        reset();
        return;
      }
      const reduce = !motionEnabled();
      const cards = cardRefs.current;
      cards.forEach((card, index) => {
        if (!card) return;
        const next = cards[index + 1];
        if (!next) {
          clear(card);
          return;
        }
        const rect = card.getBoundingClientRect();
        const { scale, brightness } = stackCover(rect.top, next.getBoundingClientRect().top, rect.height);
        card.style.transform = reduce || scale === 1 ? '' : `scale(${scale})`;
        const shade = shadeOf(card);
        if (shade) shade.style.opacity = brightness === 1 ? '' : String(Math.round((1 - brightness) * 1000) / 1000);
      });
    };

    const schedule = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    media.addEventListener('change', schedule);
    const unsubscribe = subscribeMotion(schedule);
    update();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      media.removeEventListener('change', schedule);
      unsubscribe();
      if (frame !== null) cancelAnimationFrame(frame);
      reset();
    };
  }, [cardRefs]);
};

export const FeaturedProjects = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const cardRefs = useRef([]);
  const markerRefs = useRef([]);
  useStackedCards(cardRefs);

  // Teclado na pilha: um card pode estar coberto pelo de cima (ex.: Shift+Tab
  // voltando). Ao receber foco nesse estado, a página rola até a posição
  // dele na pilha, que fica marcada por um elemento vazio antes de cada card.
  const revealIfCovered = (index) => {
    if (!window.matchMedia(STACK_QUERY).matches) return;
    const card = cardRefs.current[index];
    const next = cardRefs.current[index + 1];
    const marker = markerRefs.current[index];
    if (!card || !next || !marker) return;
    if (next.getBoundingClientRect().top >= card.getBoundingClientRect().bottom - 4) return;
    const top = marker.getBoundingClientRect().top + window.scrollY - (STACK_TOP + index * STACK_STEP);
    window.scrollTo({ top, behavior: 'instant' });
  };

  const openStudy = (event, slug) => {
    rememberProjectsSection();
    if (!canTransition() || !isPlainClick(event)) return;
    event.preventDefault();
    transitionToCaseStudy({
      navigate,
      slug,
      source: event.currentTarget.closest('article'),
      preload: loadCaseStudyPage
    });
  };

  return (
    <div className="mb-10 sm:mb-14">
      <h3 className="font-mono text-xs sm:text-sm uppercase tracking-wider text-text-primary mb-4 sm:mb-6">
        {t('featured.label')}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:flex lg:flex-col lg:gap-0">
        {FEATURED_STUDIES.map((study, index) => {
          // Total ímpar: no tablet, o último card ocupa a linha inteira. A
          // partir de lg, todos ficam largos (imagem à esquerda) e empilham.
          const wide = isWideFeatured(index, FEATURED_STUDIES.length);
          return [
            <div
              key={`${study.slug}-marker`}
              ref={(element) => { markerRefs.current[index] = element; }}
              // Onde a volta do estudo de caso rola (transitionToHome): o card
              // fica no lugar em que gruda na pilha.
              data-return={study.slug}
              data-return-offset={STACK_TOP + index * STACK_STEP}
              className="hidden lg:block h-0"
              aria-hidden="true"
            />,
            <article
              key={study.slug}
              ref={(element) => { cardRefs.current[index] = element; }}
              data-study={study.slug}
              data-return={study.slug}
              data-return-offset="96"
              style={{ '--stack-top': `${STACK_TOP + index * STACK_STEP}px` }}
              onPointerEnter={() => { loadCaseStudyPage().catch(() => {}); }}
              onPointerMove={trackSpotlight}
              onFocus={() => {
                loadCaseStudyPage().catch(() => {});
                revealIfCovered(index);
              }}
              className={`spotlight spotlight-inset group relative border border-line bg-bg-surface rounded-lg overflow-hidden flex flex-col origin-top transition-colors hover:border-accent-trace/60 has-[h3_a:focus-visible]:ring-2 has-[h3_a:focus-visible]:ring-accent-signal lg:flex-row lg:sticky lg:top-(--stack-top) lg:mb-24 lg:last:mb-0 ${wide ? 'md:col-span-2' : ''}`}
            >
              <div data-stack-shade className="pointer-events-none absolute inset-0 z-20 bg-black opacity-0" aria-hidden="true" />
              <div
                data-vt={study.cover ? 'case-cover' : undefined}
                className="aspect-[16/10] overflow-hidden border-b border-line bg-bg-primary lg:w-3/5 lg:shrink-0 lg:border-b-0 lg:border-r"
              >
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

              <div className="p-5 sm:p-6 flex flex-col flex-1 lg:justify-center lg:p-8">
                <p className="font-mono text-[11px] sm:text-xs text-accent-trace-text mb-2">{study.context[language]}</p>
                <h3 className="text-lg sm:text-xl font-bold text-text-primary mb-2">
                  {/* Link "esticado": o ::after cobre o card inteiro, então o card
                      todo é clicável sem aninhar os links secundários dentro dele. O anel de
                      foco fica no <article> (has-[...]), porque o overflow-hidden
                      dele cortaria um anel desenhado no ::after. */}
                  <Link
                    to={`/projetos/${study.slug}`}
                    onClick={(event) => openStudy(event, study.slug)}
                    className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                  >
                    <span data-vt="case-title" className="inline-block">{study.title}</span>
                  </Link>
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed mb-4 flex-1 lg:flex-none">{study.tagline[language]}</p>

                <ul className="flex flex-wrap gap-1.5 mb-5">
                  {study.tech.slice(0, 6).map((tech, techIndex) => (
                    <li
                      key={tech}
                      className={`px-2 py-0.5 rounded border border-line font-mono text-[11px] sm:text-xs text-accent-trace-text ${
                        techIndex >= 4 && !wide ? 'hidden lg:block' : ''
                      }`}
                    >
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-text-primary group-hover:text-accent-signal-text transition-colors">
                    {t('case.viewCaseStudy')}
                    <ArrowRight size={15} className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                  </span>
                  {study.demo && (
                    <a
                      href={study.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`relative z-10 ${textLink(true)}`}
                    >
                      <ExternalLink size={14} /> {t('featured.viewLive')}
                    </a>
                  )}
                  <a
                    href={study.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`relative z-10 ${textLink(true)}`}
                  >
                    <Github size={14} /> {t('featured.viewCode')}
                  </a>
                </div>
              </div>
            </article>
          ];
        })}
      </div>
    </div>
  );
};
