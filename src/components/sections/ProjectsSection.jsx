import { sectionNumber } from '../../config/sections';
import { Briefcase, Filter, Star, GitFork, Github, ExternalLink, ChevronDown } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useTheme } from '../../hooks/useTheme';
import { useProjectFilters } from '../../hooks/useProjectFilters';
import { ProjectCardSkeleton } from '../ui';
import { SearchBar } from '../forms';
import { ReadmeViewer } from '../modals';
import { ContributionGraph } from '.';
import { FeaturedProjects } from './FeaturedProjects';
import { getLanguageColor } from '../../utils/languageColors';
import { getLanguageIcon } from '../../utils/languageIcons';

export const ProjectsSection = ({ projects, loading, onSelectProject, username = 'higorxyz' }) => {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { filterTech, setFilterTech, searchTerm, setSearchTerm, filteredProjects, totalFiltered, hasMore, showMore, allTechs } = useProjectFilters(projects);

  const resultsCount = totalFiltered;
  const technologies = allTechs;

  return (
    <section id="projetos" className="py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 sm:mb-10">
          <div className="flex items-center justify-center sm:justify-start gap-2 sm:gap-3 mb-2">
            <span className="font-mono text-xs text-accent-signal-text">{sectionNumber('projetos')} /</span>
            <Briefcase className="text-accent-trace-text w-5 h-5 sm:w-6 sm:h-6" />
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-text-primary">
              {t('projects.title')}
            </h2>
          </div>
        <p className="text-center sm:text-left text-text-secondary mb-6 sm:mb-10 text-sm sm:text-base sm:pl-11">
          {t('projects.subtitle')}
          {!loading && <span className="text-accent-trace-text font-semibold"> {t('projects.autoUpdate')}</span>}
        </p>
        </div>

        <FeaturedProjects />

        <SearchBar
          onSearch={setSearchTerm}
          placeholder={t('projects.search')}
          totalResults={searchTerm ? resultsCount : undefined}
        />

        <div className="flex items-center justify-center gap-1.5 sm:gap-2 mb-8 sm:mb-12 flex-wrap max-w-4xl mx-auto px-2">
          <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-xs text-text-secondary mr-1">
            <Filter size={13} className="text-accent-trace-text" />
            <span>{t('projects.filter')}:</span>
          </div>

          {technologies.map((tech) => {
            const isAll = tech === 'all';
            const isSelected = filterTech === tech;
            const label = isAll ? t('projects.all') : tech;
            const Icon = isAll ? null : getLanguageIcon(tech);
            const color = isAll ? undefined : getLanguageColor(tech, isDark);

            return (
              <button
                key={tech}
                type="button"
                onClick={() => setFilterTech(tech)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs sm:text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-signal ${
                  isSelected
                    ? 'bg-accent-signal text-on-accent font-bold shadow-md border border-accent-signal'
                    : 'bg-bg-surface border border-line text-text-secondary hover:text-text-primary hover:border-accent-trace/50 hover:bg-bg-surface-hover'
                }`}
              >
                {Icon && (
                  <Icon
                    size={14}
                    style={{ color: isSelected ? 'currentColor' : color }}
                    className="shrink-0"
                  />
                )}
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {[...Array(6)].map((_, index) => (
              <ProjectCardSkeleton key={index} />
            ))}
          </div>
        )}

        {!loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {filteredProjects.map((project, index) => {
              const ProjectIcon = getLanguageIcon(project.language);
              return (
                <div
                  key={`${project.repoName}-${index}`}
                  className="card-motion transform bg-bg-surface border border-line rounded-lg p-4 sm:p-6 hover:-translate-y-1 hover:border-accent-trace/50 shadow-subtle-lg hover:shadow-subtle-2xl relative overflow-hidden group flex flex-col cursor-pointer"
                  onClick={() => onSelectProject(project)}
                >
                  <div className="flex justify-between items-start mb-3 sm:mb-4">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <ProjectIcon 
                        size={40} 
                        className="sm:w-10 sm:h-10 w-9 h-9 group-hover:scale-110 transition-transform" 
                        style={{ color: getLanguageColor(project.language, isDark) }}
                      />
                      <div>
                        <span 
                          className="font-semibold text-xs sm:text-sm"
                          style={{ color: getLanguageColor(project.language, isDark) }}
                        >
                          {project.language || 'Code'}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`px-2 sm:px-2.5 py-0.5 rounded-full font-mono text-[10px] sm:text-xs border ${
                        project.status === 'live'
                          ? 'border-accent-trace/50 text-accent-trace-text'
                          : 'border-line text-text-secondary'
                      }`}
                    >
                      {project.status === 'live' ? t('projects.live') : t('projects.repo')}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold mb-2 sm:mb-3 group-hover:text-accent-trace-text transition-colors">
                    {project.title}
                  </h3>
                  <div className="text-xs sm:text-sm mb-3 sm:mb-4 leading-relaxed flex-grow" onClick={(event) => event.stopPropagation()}>
                    <ReadmeViewer
                      repoName={project.repoName}
                      description={project.description}
                      emptyText={t('projects.noDescription')}
                      projectTitle={project.title}
                    />
                  </div>

                  {(project.stars > 0 || project.forks > 0) && (
                    <div className="flex items-center gap-3 sm:gap-4 text-xs text-text-secondary mb-3 sm:mb-4">
                      {project.stars > 0 && (
                        <div className="flex items-center gap-1">
                          <Star size={12} className="sm:w-3.5 sm:h-3.5" />
                          <span>{project.stars}</span>
                        </div>
                      )}
                      {project.forks > 0 && (
                        <div className="flex items-center gap-1">
                          <GitFork size={12} className="sm:w-3.5 sm:h-3.5" />
                          <span>{project.forks}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-3 sm:mb-4 min-h-[28px] sm:min-h-[32px]">
                    {project.tech.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="px-2 sm:px-3 py-0.5 sm:py-1 bg-bg-surface text-accent-trace-text border border-line rounded-full text-xs hover:bg-bg-surface transition-colors flex items-center"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-2 mt-auto">
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      className={`flex-1 px-3 sm:px-4 py-2 rounded-lg font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 transition-colors ${
                        project.status === 'live'
                          ? 'bg-accent-signal text-on-accent hover:opacity-90'
                          : 'border border-line text-text-primary hover:border-accent-trace/60'
                      }`}
                    >
                      <ExternalLink size={14} className="sm:w-4 sm:h-4" /> {project.status === 'live' ? t('projects.viewSite') : t('projects.viewRepo')}
                    </a>
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      aria-label={`GitHub — ${project.title}`}
                      className="px-3 sm:px-4 py-2 bg-bg-surface border border-line rounded-lg hover:bg-bg-surface transition-colors flex items-center justify-center"
                    >
                      <Github size={14} className="sm:w-4 sm:h-4" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {resultsCount === 0 && !loading && (
          <div className="border border-line border-dashed bg-bg-surface/40 px-6 py-10 sm:py-14 text-center">
            <p className="font-mono text-xs text-accent-signal-text mb-3">PROJECTS / NO DATA</p>
            <p className="text-text-secondary text-base sm:text-lg">{t('projects.noData')}</p>
            <p className="text-text-secondary/70 text-sm mt-2">{t('projects.noDataHint')}</p>
          </div>
        )}

        {!loading && hasMore && (
          <div className="text-center mt-6 sm:mt-8">
            <button
              onClick={showMore}
              className="inline-flex items-center gap-2 px-6 py-2.5 border border-line bg-bg-surface hover:bg-bg-surface-hover rounded-lg font-semibold text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              <ChevronDown size={16} />
              {t('projects.showMore')}
            </button>
          </div>
        )}

        <div className="text-center mt-8 sm:mt-12">
          <a
            href="https://github.com/higorxyz"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 border border-line bg-bg-surface rounded-lg font-semibold text-sm sm:text-base text-text-primary hover:border-accent-signal transition-colors"
          >
            <Github size={20} className="sm:w-5 sm:h-5" /> {t('projects.viewMoreGitHub')}
          </a>
        </div>

        <div className="mt-12 sm:mt-16">
          <ContributionGraph username={username} />
        </div>
      </div>
    </section>
  );
};