import { useRef, useState } from 'react';
import { ArrowUpRight, FileText, Star, GitFork } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { ReadmeModal } from '../modals/ReadmeModal';
import { primaryRepoLink, repoTopics, visibleRepoStats } from '../../utils/repo';
import { textLink } from '../ui/buttons';
import { repoDescription, repoTitle } from '../../config/repoDescriptions';
import { trackSpotlight } from '../../utils/spotlight';

const STAT_ICONS = { stars: Star, forks: GitFork };

// Card de um repositório da grade (dados ao vivo do GitHub). Mesma família
// dos cards de destaque: etiquetas mono de canto reto, sem logo colorido de
// linguagem, duas ações. Clicar no card abre o modal de detalhes.
export const RepoCard = ({ project, onSelect }) => {
  const { t, language } = useLanguage();
  const description = repoDescription(project, language);
  const title = repoTitle(project, language);
  const [readmeOpen, setReadmeOpen] = useState(false);
  const titleRef = useRef(null);
  const primary = primaryRepoLink(project);
  const topics = repoTopics(project).slice(0, 3);
  const stats = visibleRepoStats(project);
  const isLive = project.status === 'live';

  const stop = (event) => event.stopPropagation();

  return (
    <article
      data-flip-key={project.repoName}
      onPointerMove={trackSpotlight}
      onClick={() => {
        // Selecionar o texto da descrição não deve abrir o modal.
        if (window.getSelection()?.toString()) return;
        // Foco no título antes de abrir: ao fechar, o modal devolve o foco
        // para cá, e não para o topo da página.
        titleRef.current?.focus();
        onSelect(project);
      }}
      className="spotlight group relative flex flex-col border border-line bg-bg-surface rounded-lg p-5 cursor-pointer transition-colors hover:border-accent-trace/60 has-[h3_button:focus-visible]:ring-2 has-[h3_button:focus-visible]:ring-accent-signal"
    >
      <div className="flex items-center justify-between gap-3 mb-3 font-mono text-xs">
        {/* Sem linguagem detectada pelo GitHub: nada, em vez de um "—". */}
        {project.language && (
          <span className="inline-flex items-center gap-2 text-text-secondary">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-trace" aria-hidden="true" />
            {project.language}
          </span>
        )}
        {/* Só o selo que informa algo: "no ar". "REPO" em todo card não dizia nada. */}
        {isLive && (
          <span className="ml-auto px-1.5 py-0.5 rounded border border-accent-signal/50 text-accent-signal-text uppercase tracking-wider text-[11px]">
            {t('projects.live')}
          </span>
        )}
      </div>

      <h3 className="mb-2">
        {/* O botão no título é o alvo acessível do card inteiro. */}
        <button
          ref={titleRef}
          type="button"
          onClick={(event) => {
            stop(event);
            onSelect(project);
          }}
          className="text-left font-display font-bold text-lg text-text-primary group-hover:text-accent-trace-text transition-colors focus-visible:outline-none"
        >
          {title}
        </button>
      </h3>

      <p className={`text-sm leading-relaxed line-clamp-3 mb-4 ${description ? 'text-text-secondary' : 'text-text-secondary italic'}`}>
        {description || t('projects.noDescription')}
      </p>

      {(topics.length > 0 || stats.length > 0) && (
        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          {topics.map((topic) => (
            <span key={topic} className="px-2 py-0.5 rounded border border-line font-mono text-xs text-accent-trace-text">
              {topic}
            </span>
          ))}
          {stats.map(({ key, value }) => {
            const Icon = STAT_ICONS[key];
            return (
              <span key={key} className="inline-flex items-center gap-1 px-1 font-mono text-xs text-text-secondary">
                <Icon size={12} aria-hidden="true" /> {value}
              </span>
            );
          })}
        </div>
      )}

      <div className="mt-auto flex items-center gap-4 pt-3 border-t border-line font-mono text-xs sm:text-sm">
        <button
          type="button"
          onClick={(event) => {
            stop(event);
            setReadmeOpen(true);
          }}
          className={textLink(true, 'text-xs sm:text-sm')}
        >
          <FileText size={14} aria-hidden="true" /> {t('projects.readme')}
        </button>
        <a
          href={primary.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={stop}
          className={`ml-auto ${textLink(true, 'text-xs sm:text-sm')}`}
        >
          {primary.kind === 'site' ? t('projects.openSite') : t('projects.viewCode')}
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>

      {/* Eventos de React atravessam o portal: sem este stop, um clique
          dentro do README subiria até o card e abriria o modal de projeto. */}
      <div onClick={stop} className="contents">
        <ReadmeModal
          repoName={project.repoName}
          title={title}
          githubUrl={project.github}
          isOpen={readmeOpen}
          onClose={() => setReadmeOpen(false)}
        />
      </div>
    </article>
  );
};
