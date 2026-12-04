import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Portal from '../common/Portal';
import { textLink } from '../ui/buttons';
import { ModalHeader } from './ModalHeader';
import { useLanguage } from '../../hooks/useLanguage';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useModalA11y } from '../../hooks/useModalA11y';

// README de um repositório, renderizado a partir de /api/github-readme
// (roda no servidor e cacheia). Controlado por quem abre: o card da grade e
// o modal de projeto. O HTML é sanitizado com DOMPurify, carregado sob
// demanda, antes de entrar em qualquer elemento.
const cache = new Map();

const loadReadme = async (repoName) => {
  if (cache.has(repoName)) return cache.get(repoName);
  const response = await fetch(`/api/github-readme?repo=${encodeURIComponent(repoName)}`);
  if (!response.ok) throw new Error('README não encontrado');

  const html = await response.text();
  const { default: DOMPurify } = await import('dompurify');
  const container = document.createElement('div');
  container.innerHTML = DOMPurify.sanitize(html);

  container.querySelectorAll('a').forEach((link) => {
    const href = link.getAttribute('href');
    if (href && (href.startsWith('#') || href.startsWith('http://localhost'))) {
      link.replaceWith(document.createTextNode(link.textContent));
    } else if (href && href.startsWith('http')) {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    }
  });

  cache.set(repoName, container.innerHTML);
  return container.innerHTML;
};

export const ReadmeModal = ({ repoName, title, githubUrl, isOpen, onClose }) => {
  const { t } = useLanguage();
  const [state, setState] = useState({ status: 'idle', html: '' });

  useBodyScrollLock(isOpen);
  const containerRef = useModalA11y(isOpen, onClose);

  useEffect(() => {
    if (!isOpen || !repoName) return undefined;
    let active = true;
    setState({ status: 'loading', html: '' });
    loadReadme(repoName)
      .then((html) => active && setState({ status: 'ready', html }))
      .catch((error) => {
        console.error('Erro ao buscar README:', error);
        if (active) setState({ status: 'error', html: '' });
      });
    return () => {
      active = false;
    };
  }, [isOpen, repoName]);

  if (!isOpen) return null;

  return (
    <Portal>
      <div
        className="fixed inset-0 z-[10010] flex items-center justify-center sm:p-6 bg-black/70 backdrop-blur-sm animate-fadeIn"
        onClick={onClose}
      >
        <div
          ref={containerRef}
          role="dialog"
          aria-modal="true"
          aria-label={`README — ${title}`}
          tabIndex={-1}
          className="w-full max-w-5xl h-full sm:h-auto sm:max-h-[92vh] flex flex-col overflow-hidden bg-bg-surface sm:border sm:border-line sm:rounded-lg shadow-2xl outline-none animate-scaleIn"
          onClick={(event) => event.stopPropagation()}
        >
          <ModalHeader label="README" title={title} onClose={onClose} closeLabel={t('readme.close')} />

          <div className="flex-1 min-h-0 overflow-y-auto bg-bg-primary p-4 sm:p-8">
            {state.status === 'loading' && (
              <p className="py-16 text-center font-mono text-sm text-text-secondary" role="status">
                {t('readme.loading')}
              </p>
            )}

            {state.status === 'error' && (
              <div className="max-w-md mx-auto my-16 border border-line bg-bg-surface rounded-lg p-6 text-center">
                <p className="font-mono text-xs text-accent-signal-text mb-2">README / 404</p>
                <p className="text-text-primary font-semibold mb-1">{t('readme.notAvailable')}</p>
                <p className="text-sm text-text-secondary">{t('readme.noFile')}</p>
              </div>
            )}

            {state.status === 'ready' && (
              <article className="max-w-3xl mx-auto border border-line bg-bg-surface rounded-lg p-5 sm:p-8">
                <div
                  className="readme-content"
                  dangerouslySetInnerHTML={{ __html: state.html }}
                />
              </article>
            )}
          </div>

          {githubUrl && (
            <div className="flex justify-end px-4 sm:px-6 py-3 border-t border-line bg-bg-surface">
              <a href={githubUrl} target="_blank" rel="noopener noreferrer" className={textLink(true)}>
                {t('readme.openGithub')} <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>
    </Portal>
  );
};
