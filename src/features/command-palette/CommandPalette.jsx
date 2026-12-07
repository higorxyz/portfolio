import { useEffect, useId, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Copy, FileText, Github, Languages, Linkedin, Moon, Search, Sun } from 'lucide-react';
import Portal from '../../components/common/Portal';
import { useModalA11y } from '../../hooks/useModalA11y';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useLanguage } from '../../hooks/useLanguage';
import { useTheme } from '../../hooks/useTheme';
import { SECTIONS } from '../../config/sections';
import { CASE_STUDIES, localizeText } from '../../config/caseStudies';
import { motionEnabled } from '../../utils/motionEnv';
import { filterCommands, moveActive, OPEN_CV_EVENT } from './commands';

const EMAIL = 'dev.higorxyz@gmail.com';
const GITHUB_URL = 'https://github.com/higorxyz';
const LINKEDIN_URL = 'https://www.linkedin.com/in/higorbatista';
const NAV_OFFSET = 70;

/** Rola até a seção (na home) e põe o foco nela, sem um segundo salto. */
const scrollToSection = (id) => {
  const element = document.getElementById(id);
  if (!element) return;
  const top = element.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
  window.scrollTo({ top: Math.max(0, top), behavior: motionEnabled() ? 'smooth' : 'instant' });
  if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '-1');
  element.focus({ preventScroll: true });
};

/**
 * Paleta de comandos (Ctrl/⌘+K): seções, estudos de caso e ações do site
 * numa busca só. Abre e fecha sem animação: é uma ferramenta, e quem usa
 * atalho quer resposta imediata. Padrão de acessibilidade: combobox com
 * listbox (WAI-ARIA APG); o foco fica no campo e as setas mudam a opção ativa
 * (aria-activedescendant).
 */
export const CommandPalette = ({ onClose }) => {
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const containerRef = useModalA11y(true, onClose);
  useBodyScrollLock(true);

  const baseId = useId();
  const listId = `${baseId}-list`;
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);

  const commands = useMemo(() => {
    const sections = SECTIONS.map((section) => ({
      id: `section-${section.id}`,
      group: 'sections',
      label: t(section.navKey),
      hint: section.number,
      keywords: section.id,
      perform: () => (pathname === '/' ? scrollToSection(section.id) : navigate(`/#${section.id}`)),
    }));
    const studies = CASE_STUDIES.map((study) => ({
      id: `study-${study.slug}`,
      group: 'projects',
      label: study.title,
      detail: localizeText(study.context, language),
      Icon: ArrowRight,
      keywords: `${study.tech.join(' ')} ${localizeText(study.tagline, language)}`,
      perform: () => navigate(`/projetos/${study.slug}`),
    }));
    const actions = [
      {
        id: 'theme',
        label: theme === 'dark' ? t('palette.themeLight') : t('palette.themeDark'),
        Icon: theme === 'dark' ? Sun : Moon,
        keywords: 'tema theme claro escuro light dark',
        perform: () => toggleTheme(),
      },
      {
        id: 'language',
        label: t('palette.language'),
        Icon: Languages,
        keywords: 'idioma language english português portugues pt en',
        perform: () => setLanguage(language === 'pt' ? 'en' : 'pt'),
      },
      {
        id: 'cv',
        label: t('palette.cv'),
        Icon: FileText,
        keywords: 'cv curriculo resume pdf',
        perform: () => window.dispatchEvent(new CustomEvent(OPEN_CV_EVENT)),
      },
      {
        id: 'email',
        label: copied ? `${t('palette.copied')} ✓` : t('palette.copyEmail'),
        detail: EMAIL,
        Icon: Copy,
        keywords: 'email e-mail contato contact copiar copy',
        keepOpen: true,
        perform: async () => {
          try {
            await navigator.clipboard.writeText(EMAIL);
            setCopied(true);
          } catch {
            window.location.href = `mailto:${EMAIL}`;
          }
        },
      },
      {
        id: 'github',
        label: t('palette.github'),
        detail: 'github.com/higorxyz',
        Icon: Github,
        keywords: 'github codigo code repositorios repos',
        perform: () => window.open(GITHUB_URL, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'linkedin',
        label: t('palette.linkedin'),
        Icon: Linkedin,
        keywords: 'linkedin perfil profile',
        perform: () => window.open(LINKEDIN_URL, '_blank', 'noopener,noreferrer'),
      },
    ].map((action) => ({ ...action, group: 'actions' }));
    return [...sections, ...studies, ...actions];
  }, [t, language, setLanguage, theme, toggleTheme, navigate, pathname, copied]);

  const results = useMemo(() => filterCommands(commands, query), [commands, query]);
  const activeIndex = results.length ? Math.min(active, results.length - 1) : -1;
  const activeCommand = activeIndex >= 0 ? results[activeIndex] : null;
  const optionId = (command) => `${baseId}-${command.id}`;
  const activeId = activeCommand ? optionId(activeCommand) : undefined;

  // A opção ativa sempre visível dentro da lista rolável.
  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  const run = (command) => {
    if (command.keepOpen) {
      command.perform();
      return;
    }
    onClose();
    // Depois de fechar: o foco já voltou para quem abriu, e a ação (rolar,
    // navegar, abrir o currículo) não briga com isso.
    window.requestAnimationFrame(() => command.perform());
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(moveActive(activeIndex, event.key === 'ArrowDown' ? 1 : -1, results.length));
    } else if (event.key === 'Enter' && activeCommand) {
      event.preventDefault();
      run(activeCommand);
    }
  };

  const groupLabel = {
    sections: t('palette.sections'),
    projects: t('palette.projects'),
    actions: t('palette.actions'),
  };

  // Sem busca, as opções aparecem agrupadas; com busca, numa lista só, por relevância.
  const blocks = query.trim()
    ? [{ key: 'results', label: null, items: results }]
    : ['sections', 'projects', 'actions'].map((group) => ({
        key: group,
        label: groupLabel[group],
        items: results.filter((command) => command.group === group),
      }));

  const renderOption = (command) => {
    const index = results.indexOf(command);
    const isActive = index === activeIndex;
    const { Icon } = command;
    return (
      <div
        key={command.id}
        id={optionId(command)}
        role="option"
        aria-selected={isActive}
        onMouseMove={() => index !== activeIndex && setActive(index)}
        onClick={() => run(command)}
        className={`flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer text-sm border-l-2 ${
          isActive
            ? 'bg-bg-surface-hover text-text-primary border-accent-signal'
            : 'text-text-secondary border-transparent'
        }`}
      >
        <span className="w-6 shrink-0 font-mono text-[11px] text-accent-signal-text" aria-hidden="true">
          {command.hint ?? (Icon ? <Icon size={14} strokeWidth={1.75} /> : null)}
        </span>
        <span className="flex-1 min-w-0 truncate">{command.label}</span>
        {command.detail && (
          <span className="hidden sm:block shrink-0 max-w-[45%] truncate font-mono text-[11px] text-text-secondary">
            {command.detail}
          </span>
        )}
      </div>
    );
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-[10020] flex items-start justify-center px-4 pt-[12vh]">
        <div className="absolute inset-0 bg-black/60" onClick={onClose} aria-hidden="true" />
        <div
          ref={containerRef}
          role="dialog"
          aria-modal="true"
          aria-label={t('palette.title')}
          className="relative w-full max-w-xl overflow-hidden rounded-lg border border-line bg-bg-surface shadow-2xl"
        >
          <div className="flex items-center gap-3 border-b border-line px-4">
            <Search size={16} className="shrink-0 text-text-secondary" aria-hidden="true" />
            <input
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={activeId}
              aria-label={t('palette.title')}
              placeholder={t('palette.placeholder')}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              spellCheck={false}
              className="w-full bg-transparent py-3.5 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none"
            />
            <kbd className="hidden sm:inline font-mono text-[11px] text-text-secondary border border-line rounded px-1.5 py-0.5">
              esc
            </kbd>
          </div>

          <div id={listId} role="listbox" aria-label={t('palette.title')} className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
            {results.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-text-secondary">
                {t('palette.empty')} “{query.trim()}”
              </p>
            ) : (
              blocks.map(({ key, label, items }) => {
                if (!items.length) return null;
                if (!label) return items.map(renderOption);
                const headingId = `${baseId}-${key}`;
                return (
                  <div key={key} role="group" aria-labelledby={headingId} className="mb-1 last:mb-0">
                    <div
                      id={headingId}
                      role="presentation"
                      className="px-3 pt-2 pb-1 font-mono text-[11px] uppercase tracking-wider text-text-secondary"
                    >
                      {label}
                    </div>
                    {items.map(renderOption)}
                  </div>
                );
              })
            )}
          </div>

          <div className="hidden sm:flex items-center gap-4 border-t border-line px-4 py-2 font-mono text-[11px] text-text-secondary" aria-hidden="true">
            <span>↑↓ {t('palette.navigate')}</span>
            <span>↵ {t('palette.run')}</span>
            <span>esc {t('palette.close')}</span>
          </div>
          <span role="status" aria-live="polite" className="sr-only">
            {copied ? t('palette.copied') : ''}
          </span>
        </div>
      </div>
    </Portal>
  );
};
