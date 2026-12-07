import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, GraduationCap, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useScrollProgress } from '../../hooks/useScrollProgress';
import { useMotionEnabled } from '../../hooks/useMotionEnabled';
import { supportsScrollTimeline } from '../../utils/scrollTimeline';
import { SectionHeader } from '../common/SectionHeader';
import { TIMELINE } from '../../config/timeline';
import { withSemester } from '../../utils/semester';

// Trajetória: a linha laranja cresce conforme a lista passa pela tela e cada
// item "acende" quando ela chega no ponto dele. Com animation-timeline, a
// linha é só CSS (.timeline-list em index.css) e os itens acendem por
// IntersectionObserver; sem suporte, tudo é escrito por ref a cada quadro
// (useScrollProgress). Sem movimento, tudo já nasce aceso.
const CSS_DRIVEN = supportsScrollTimeline();

/**
 * Cada item acende quando passa pela linha em que a ponta laranja está: ela
 * sai de 75% da altura da tela e termina em 50% (mesmas contas de
 * scrollProgress com start 0.75 e end 0.5), então o item na fração p da lista
 * acende ao cruzar (0.75 − 0.25·p) da tela. Um observador por item, sem
 * trabalho a cada quadro.
 */
const useTimelineLights = (listRef, itemRefs, enabled) => {
  const motionOk = useMotionEnabled();

  useEffect(() => {
    const list = listRef.current;
    if (!enabled || !list) return undefined;
    const items = itemRefs.current.filter(Boolean);
    if (!motionOk) {
      items.forEach((item) => item.classList.add('is-lit'));
      return undefined;
    }

    let observers = [];
    const setup = () => {
      observers.forEach((observer) => observer.disconnect());
      const height = list.offsetHeight || 1;
      observers = items.map((item) => {
        const line = 0.75 - 0.25 * Math.min(1, (item.offsetTop + 10) / height);
        const observer = new IntersectionObserver(([entry]) => {
          const limit = entry.rootBounds ? entry.rootBounds.bottom : window.innerHeight * line;
          item.classList.toggle('is-lit', entry.boundingClientRect.top < limit);
        }, { rootMargin: `0px 0px -${((1 - line) * 100).toFixed(2)}% 0px` });
        observer.observe(item);
        return observer;
      });
    };

    setup();
    const resize = new ResizeObserver(setup);
    resize.observe(list);
    return () => {
      observers.forEach((observer) => observer.disconnect());
      resize.disconnect();
    };
  }, [listRef, itemRefs, enabled, motionOk]);
};

export const TimelineSection = () => {
  const { t, language } = useLanguage();
  const lineRef = useRef(null);
  const itemRefs = useRef([]);

  const listRef = useScrollProgress((progress) => {
    const list = listRef.current;
    if (lineRef.current) lineRef.current.style.transform = `scaleY(${progress})`;
    if (!list) return;
    const height = list.offsetHeight || 1;
    itemRefs.current.forEach((item) => {
      if (!item) return;
      // O ponto fica ~10px abaixo do topo do item.
      const threshold = (item.offsetTop + 10) / height;
      item.classList.toggle('is-lit', progress >= threshold - 0.02);
    });
  }, { start: 0.75, end: 0.5, key: language, enabled: !CSS_DRIVEN });
  useTimelineLights(listRef, itemRefs, CSS_DRIVEN);

  return (
    <section id="trajetoria" className="py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-16 items-start">
        <SectionHeader
          id="trajetoria"
          title={t('timeline.title')}
          subtitle={t('timeline.subtitle')}
          className="lg:sticky lg:top-28"
        />

        <ol ref={listRef} className="timeline-list relative pl-10 sm:pl-12">
          <span className="absolute left-[11px] top-3 bottom-3 w-px bg-line" aria-hidden="true" />
          <span
            ref={lineRef}
            className="timeline-progress absolute left-[11px] top-3 bottom-3 w-px bg-accent-signal"
            aria-hidden="true"
          />

          {TIMELINE.map((item, index) => {
            const Icon = item.kind === 'study' ? GraduationCap : Briefcase;
            return (
              <li
                key={item.id}
                ref={(el) => { itemRefs.current[index] = el; }}
                className="timeline-item relative pb-10 last:pb-0"
              >
                <span
                  className="timeline-dot absolute -left-10 sm:-left-12 top-1 w-[23px] h-[23px] rounded-full border border-line bg-bg-surface flex items-center justify-center"
                  aria-hidden="true"
                >
                  <Icon size={12} className="text-text-primary" />
                </span>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-1.5">
                  <span className="font-mono text-xs text-accent-trace-text">{item.period[language]}</span>
                  {item.current && (
                    <span className="font-mono text-[11px] uppercase tracking-wider px-1.5 py-0.5 rounded border border-accent-signal/50 text-accent-signal-text">
                      {t('timeline.current')}
                    </span>
                  )}
                </div>
                <h3 className="text-lg sm:text-xl font-display font-bold text-text-primary">
                  {item.role[language]}
                </h3>
                <p className="text-sm text-text-secondary mb-3">
                  <span className="text-text-primary font-semibold">{item.org}</span> · {item.place}
                </p>
                <p className="text-sm sm:text-base text-text-secondary leading-relaxed max-w-2xl">
                  {withSemester(item.text[language], language)}
                </p>
                {item.links?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {item.links.map((link) => (
                      <Link
                        key={link.slug}
                        to={`/projetos/${link.slug}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-line font-mono text-xs text-accent-trace-text hover:border-accent-trace transition-colors"
                      >
                        {link.label} <ArrowRight size={12} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};
