import { useRef } from 'react';
import { Github, ChevronDown } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useProjectFilters } from '../../hooks/useProjectFilters';
import { useFlip } from '../../hooks/useFlip';
import { useSkeletonGate } from '../../hooks/useSkeletonGate';
import { useSlidingPill } from '../../hooks/useSlidingPill';
import { ProjectCardSkeleton } from '../ui';
import { SearchBar } from '../forms';
import { SectionHeader } from '../common/SectionHeader';
import { ContributionGraph } from '.';
import { FeaturedProjects } from './FeaturedProjects';
import { RepoCard } from './RepoCard';
import { button } from '../ui/buttons';

export const ProjectsSection = ({ projects, loading, onSelectProject, username = 'higorxyz' }) => {
  const { t, language } = useLanguage();
  const searchInputRef = useRef(null);
  const { filterTech, setFilterTech, searchTerm, setSearchTerm, filteredProjects, totalFiltered, hasMore, showMore, allTechs } = useProjectFilters(projects);
  // Ao filtrar, buscar ou mostrar mais, os cards deslizam até o lugar novo.
  const gridRef = useRef(null);
  useFlip(gridRef, filteredProjects.map((project) => project.repoName).join('|'));
  // Skeleton só se a carga demorar (e então por pelo menos 400 ms).
  const phase = useSkeletonGate(loading);
  const showCards = phase === 'content';
  // O fundo laranja do filtro desliza de um botão para o outro.
  const chipsRef = useRef(null);
  const pillRef = useSlidingPill(chipsRef, `${filterTech}|${allTechs.join(',')}|${language}`);

  return (
    <section id="projetos" className="py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <SectionHeader id="projetos" title={t('projects.title')} subtitle={t('projects.subtitle')} />

        <FeaturedProjects />

        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5 border-t border-line pt-8">
          <h3 className="font-mono text-xs sm:text-sm uppercase tracking-wider text-text-primary">
            {t('projects.otherLabel')}
          </h3>
          <span className="inline-flex items-center gap-2 font-mono text-xs text-text-secondary">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-trace" aria-hidden="true" />
            {t('projects.liveData')}
          </span>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start mb-8">
          <SearchBar
            value={searchTerm}
            onSearch={setSearchTerm}
            inputRef={searchInputRef}
            placeholder={t('projects.search')}
            totalResults={searchTerm ? totalFiltered : undefined}
          />

          <div ref={chipsRef} role="group" aria-label={t('projects.filter')} className="relative flex flex-wrap gap-2">
            <span ref={pillRef} className="filter-pill rounded bg-accent-signal" aria-hidden="true" />
            {allTechs.map((tech) => {
              const isSelected = filterTech === tech;
              return (
                <button
                  key={tech}
                  type="button"
                  onClick={() => setFilterTech(tech)}
                  aria-pressed={isSelected}
                  className={`filter-chip relative px-3 py-1.5 rounded font-mono text-xs sm:text-sm border focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-signal ${
                    isSelected
                      ? 'border-accent-signal text-on-accent font-semibold'
                      : 'border-line text-text-secondary hover:text-text-primary hover:border-accent-trace/60'
                  }`}
                >
                  {tech === 'all' ? t('projects.all') : tech}
                </button>
              );
            })}
          </div>
        </div>

        {!showCards && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[...Array(6)].map((_, index) => (
              <ProjectCardSkeleton key={index} className={phase === 'wait' ? 'invisible' : ''} />
            ))}
          </div>
        )}

        {showCards && totalFiltered > 0 && (
          <div ref={gridRef} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredProjects.map((project) => (
              <RepoCard key={project.repoName} project={project} onSelect={onSelectProject} />
            ))}
          </div>
        )}

        {showCards && projects.length > 0 && totalFiltered === 0 && (
          <div className="border border-dashed border-line rounded-lg px-6 py-10 text-center">
            <p className="font-mono text-xs sm:text-sm text-text-secondary break-words">
              <span className="text-accent-signal-text">$</span> grep {searchTerm ? `"${searchTerm}"` : '*'}
              {filterTech !== 'all' && ` --lang ${filterTech}`}
            </p>
            <p className="font-mono text-sm text-text-primary mt-1 mb-5">{t('projects.noMatch')}</p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setFilterTech('all');
                // Este bloco some com os resultados de volta: o foco vai para a busca.
                searchInputRef.current?.focus();
              }}
              className={button('secondary')}
            >
              {t('projects.clearAll')}
            </button>
          </div>
        )}

        {/* Só quando o GitHub não trouxe nada: uma busca sem resultado já é
            avisada pela linha de status da busca. */}
        {showCards && projects.length === 0 && (
          <div className="border border-line border-dashed rounded-lg bg-bg-surface/40 px-6 py-10 sm:py-14 text-center">
            <p className="font-mono text-xs text-accent-signal-text mb-3">{t('projects.noDataLabel')}</p>
            <p className="text-text-secondary text-base sm:text-lg">{t('projects.noData')}</p>
            <p className="text-text-secondary text-sm mt-2">{t('projects.noDataHint')}</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
          {showCards && hasMore && (
            <button
              type="button"
              onClick={showMore}
              className={button('secondary')}
            >
              <ChevronDown size={16} aria-hidden="true" />
              {t('projects.showMore')}
            </button>
          )}
          <a
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className={button('secondary')}
          >
            <Github size={16} aria-hidden="true" /> {t('projects.viewMoreGitHub')}
          </a>
        </div>

        <div className="mt-12 sm:mt-16">
          <ContributionGraph username={username} />
        </div>
      </div>
    </section>
  );
};
