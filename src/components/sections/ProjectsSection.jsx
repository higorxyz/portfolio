import { Github, ChevronDown } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useProjectFilters } from '../../hooks/useProjectFilters';
import { ProjectCardSkeleton } from '../ui';
import { SearchBar } from '../forms';
import { SectionHeader } from '../common/SectionHeader';
import { ContributionGraph } from '.';
import { FeaturedProjects } from './FeaturedProjects';
import { RepoCard } from './RepoCard';

export const ProjectsSection = ({ projects, loading, onSelectProject, username = 'higorxyz' }) => {
  const { t } = useLanguage();
  const { filterTech, setFilterTech, searchTerm, setSearchTerm, filteredProjects, totalFiltered, hasMore, showMore, allTechs } = useProjectFilters(projects);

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
            onSearch={setSearchTerm}
            placeholder={t('projects.search')}
            totalResults={searchTerm ? totalFiltered : undefined}
          />

          <div role="group" aria-label={t('projects.filter')} className="flex flex-wrap gap-2">
            {allTechs.map((tech) => {
              const isSelected = filterTech === tech;
              return (
                <button
                  key={tech}
                  type="button"
                  onClick={() => setFilterTech(tech)}
                  aria-pressed={isSelected}
                  className={`px-3 py-1.5 rounded font-mono text-xs sm:text-sm border transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-signal ${
                    isSelected
                      ? 'border-accent-signal bg-accent-signal text-on-accent font-semibold'
                      : 'border-line text-text-secondary hover:text-text-primary hover:border-accent-trace/60'
                  }`}
                >
                  {tech === 'all' ? t('projects.all') : tech}
                </button>
              );
            })}
          </div>
        </div>

        {loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[...Array(6)].map((_, index) => (
              <ProjectCardSkeleton key={index} />
            ))}
          </div>
        )}

        {!loading && totalFiltered > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredProjects.map((project) => (
              <RepoCard key={project.repoName} project={project} onSelect={onSelectProject} />
            ))}
          </div>
        )}

        {/* Só quando o GitHub não trouxe nada: uma busca sem resultado já é
            avisada pela linha de status da busca. */}
        {!loading && projects.length === 0 && (
          <div className="border border-line border-dashed rounded-lg bg-bg-surface/40 px-6 py-10 sm:py-14 text-center">
            <p className="font-mono text-xs text-accent-signal-text mb-3">PROJECTS / NO DATA</p>
            <p className="text-text-secondary text-base sm:text-lg">{t('projects.noData')}</p>
            <p className="text-text-secondary text-sm mt-2">{t('projects.noDataHint')}</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
          {!loading && hasMore && (
            <button
              type="button"
              onClick={showMore}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-line font-mono text-sm text-text-secondary hover:text-text-primary hover:border-accent-trace/60 transition-colors"
            >
              <ChevronDown size={16} aria-hidden="true" />
              {t('projects.showMore')}
            </button>
          )}
          <a
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-line font-mono text-sm text-text-primary hover:border-accent-signal transition-colors"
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
