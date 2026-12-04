import { useEffect, useState } from 'react';
import { ExternalLink, Github, FileText, Star, GitFork } from 'lucide-react';
import Portal from '../common/Portal';
import { ModalHeader } from './ModalHeader';
import { ReadmeModal } from './ReadmeModal';
import { useLanguage } from '../../hooks/useLanguage';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useModalA11y } from '../../hooks/useModalA11y';
import { repoTopics, visibleRepoStats } from '../../utils/repo';

const STAT_ICONS = { stars: Star, forks: GitFork };

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640);
  useEffect(() => {
    let timeoutId;
    const onResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => setIsMobile(window.innerWidth < 640), 150);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', onResize);
    };
  }, []);
  return isMobile;
};

const Block = ({ number, title, children }) => (
  <section>
    <h3 className="font-mono text-xs mb-3">
      <span className="text-accent-signal-text">{number} / </span>
      <span className="uppercase tracking-wider text-text-primary">{title}</span>
    </h3>
    {children}
  </section>
);

const buttonBase =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-mono text-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-signal';
const primaryButton = `${buttonBase} bg-accent-signal text-on-accent font-semibold hover:opacity-90`;
const secondaryButton = `${buttonBase} border border-line text-text-primary hover:border-accent-signal`;

// Modal de um repositório da grade, na mesma linguagem das páginas de
// estudo de caso: cabeçalho "PROJETO / Nome", blocos numerados em mono, só
// o que tem conteúdo (sem estatísticas zeradas).
export const ProjectModal = ({ project, isOpen, onClose }) => {
  const { t, language } = useLanguage();
  const locale = language === 'en' ? 'en-US' : 'pt-BR';
  const isMobile = useIsMobile();
  const [readmeOpen, setReadmeOpen] = useState(false);

  useBodyScrollLock(isOpen);
  const containerRef = useModalA11y(isOpen, onClose);

  if (!isOpen || !project) return null;

  const topics = repoTopics(project);
  const stats = visibleRepoStats(project);
  const formatDate = (iso) => new Date(iso).toLocaleDateString(locale);
  const meta = [
    project.language,
    project.createdAt && `${t('modal.created')} ${formatDate(project.createdAt)}`,
    project.updatedAt && `${t('modal.updated')} ${formatDate(project.updatedAt)}`
  ].filter(Boolean);

  let blockNumber = 0;
  const next = () => String(++blockNumber).padStart(2, '0');

  return (
    <Portal>
      <div
        className="fixed inset-0 z-[10000] flex items-center justify-center sm:p-6 bg-black/70 backdrop-blur-sm animate-fadeIn"
        onClick={onClose}
      >
        <div
          ref={containerRef}
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
          tabIndex={-1}
          className="w-full max-w-4xl h-full sm:h-auto sm:max-h-[92vh] flex flex-col overflow-hidden bg-bg-surface sm:border sm:border-line sm:rounded-lg shadow-2xl outline-none animate-scaleIn"
          onClick={(event) => event.stopPropagation()}
        >
          <ModalHeader label={t('modal.label')} title={project.title} onClose={onClose} closeLabel={t('modal.close')} />

          <div className="flex-1 overflow-y-auto bg-bg-primary p-5 sm:p-8 space-y-8">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-text-secondary">
              {meta.map((item, index) => (
                <span key={item} className="inline-flex items-center gap-3">
                  {index > 0 && <span aria-hidden="true">·</span>}
                  {index === 0 && project.language && (
                    <span className="w-1.5 h-1.5 rounded-full bg-accent-trace" aria-hidden="true" />
                  )}
                  {item}
                </span>
              ))}
              {stats.map(({ key, value }) => {
                const Icon = STAT_ICONS[key];
                return (
                  <span key={key} className="inline-flex items-center gap-1" aria-label={`${value} ${t(`modal.${key}`)}`}>
                    <span aria-hidden="true">·</span>
                    <Icon size={12} aria-hidden="true" /> {value}
                  </span>
                );
              })}
            </p>

            <Block number={next()} title={t('modal.about')}>
              <p className="text-text-secondary leading-relaxed max-w-2xl">
                {project.description || t('projects.noDescription')}
              </p>
            </Block>

            {topics.length > 0 && (
              <Block number={next()} title={t('modal.topics')}>
                <ul className="flex flex-wrap gap-2">
                  {topics.map((topic) => (
                    <li key={topic} className="px-2.5 py-1 rounded border border-line font-mono text-xs text-accent-trace-text">
                      {topic}
                    </li>
                  ))}
                </ul>
              </Block>
            )}

            {project.demo && (
              <Block number={next()} title={t('modal.preview')}>
                <div className="rounded-lg overflow-hidden border border-line bg-bg-surface">
                  <div className="flex items-center gap-3 px-3 py-2 border-b border-line font-mono text-xs">
                    <span className="min-w-0 flex-1 truncate text-text-secondary">{project.demo}</span>
                  </div>
                  <div className="relative w-full h-[300px] sm:h-[460px] overflow-hidden">
                    <iframe
                      src={project.demo}
                      className="absolute top-0 left-0"
                      style={{
                        width: isMobile ? '375px' : '1400px',
                        height: isMobile ? '667px' : '1000px',
                        border: 'none',
                        pointerEvents: 'none',
                        transform: isMobile ? 'scale(1)' : 'scale(0.5)',
                        transformOrigin: isMobile ? 'top center' : '0 0'
                      }}
                      title={`${t('modal.preview')} — ${project.title}`}
                      sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                      loading="lazy"
                      tabIndex={-1}
                    />
                    {/* O iframe é só imagem (pointer-events desligado): o clique
                        abre o site de verdade em nova aba. */}
                    <a
                      href={project.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute inset-0 z-10"
                      aria-label={`${t('modal.openSite')} — ${project.title}`}
                    />
                  </div>
                </div>
              </Block>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button type="button" onClick={() => setReadmeOpen(true)} className={secondaryButton}>
                <FileText size={16} aria-hidden="true" /> {t('modal.readReadme')}
              </button>
              {project.demo && (
                <a href={project.demo} target="_blank" rel="noopener noreferrer" className={primaryButton}>
                  <ExternalLink size={16} aria-hidden="true" /> {t('modal.openSite')}
                </a>
              )}
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className={project.demo ? secondaryButton : primaryButton}
              >
                <Github size={16} aria-hidden="true" /> {t('modal.viewGithub')}
              </a>
            </div>
          </div>
        </div>
      </div>

      <ReadmeModal
        repoName={project.repoName}
        title={project.title}
        isOpen={readmeOpen}
        onClose={() => setReadmeOpen(false)}
      />
    </Portal>
  );
};
