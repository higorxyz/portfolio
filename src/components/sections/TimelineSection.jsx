import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, GraduationCap, Route, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useScrollProgress } from '../../hooks/useScrollProgress';
import { sectionNumber } from '../../config/sections';
import { TIMELINE } from '../../config/timeline';
import { withSemester } from '../../utils/semester';

// Trajetória: a linha laranja cresce conforme a lista passa pela tela e cada
// item "acende" quando ela chega no ponto dele. Estilos escritos por ref
// (ver useScrollProgress); com reduced motion tudo já nasce aceso.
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
  }, { start: 0.75, end: 0.5, key: language });

  return (
    <section id="trajetoria" className="py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-16 items-start">
        <div className="lg:sticky lg:top-28">
          <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
            <span className="font-mono text-xs text-accent-signal-text">{sectionNumber('trajetoria')} /</span>
            <Route className="text-accent-trace-text w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-text-primary">
              {t('timeline.title')}
            </h2>
          </div>
          <p className="text-center sm:text-left text-text-secondary text-sm sm:text-base max-w-md sm:pl-10">
            {t('timeline.subtitle')}
          </p>
        </div>

        <ol ref={listRef} className="relative pl-10 sm:pl-12">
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
                    <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded border border-accent-signal/50 text-accent-signal-text">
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
