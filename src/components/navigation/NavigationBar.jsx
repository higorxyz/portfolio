import { useState, useRef, useEffect } from 'react';
import { useTheme } from '../../hooks/useTheme';
import { useLanguage } from '../../hooks/useLanguage';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useTypedText } from '../../hooks/useTypedText';
import { ScrambleText } from '../common/ScrambleText';
import { SECTIONS, navPath } from '../../config/sections';

// Seções do índice: "início" fica no logo (clicar nele volta ao topo).
const INDEX_SECTIONS = SECTIONS.filter((section) => section.id !== 'home');
const LANGUAGES = [
  { code: 'pt', name: 'Português' },
  { code: 'en', name: 'English' }
];

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-signal focus-visible:ring-offset-4 focus-visible:ring-offset-bg-primary';

/**
 * Navbar: o logo é o caminho da seção atual (~/higorxyz/projetos), as seções
 * formam um índice numerado como os cabeçalhos ("03 / Projetos") e idioma,
 * tema e currículo são controles de texto. Sem fundo no topo da página; o
 * fundo aparece ao rolar ou com o menu do celular aberto.
 */
export const NavigationBar = ({ activeSection, onNavigate, onDownloadCV, pathSuffix }) => {
  const { theme, toggleTheme } = useTheme();
  const { t, language, setLanguage } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuButtonRef = useRef(null);

  const activeEntry = SECTIONS.find((section) => section.id === activeSection);
  const segments = navPath([
    activeEntry && activeEntry.id !== 'home' ? t(activeEntry.navKey) : null,
    pathSuffix
  ]);
  const fullPath = segments.map((segment) => `/${segment}`).join('');
  // Quando a seção muda, o trecho depois de ~/higorxyz é apagado e redigitado.
  const { text: typedPath, typing } = useTypedText(fullPath, { typeMs: 30, deleteMs: 15 });
  const isDark = theme === 'dark';

  const handleNavigate = (section) => {
    onNavigate(section);
    setIsMenuOpen(false);
  };

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Menu do celular aberto: Esc fecha (e devolve o foco ao botão) e o fundo
  // não rola por trás do véu.
  useBodyScrollLock(isMenuOpen);
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isMenuOpen]);

  const solid = isScrolled || isMenuOpen;

  const tools = (
    <>
      <span role="group" aria-label={t('nav.language')} className="flex items-center">
        {LANGUAGES.map((lang, i) => (
          <span key={lang.code} className="flex items-center">
            {i > 0 && <span className="text-text-secondary/60" aria-hidden="true">/</span>}
            <button
              type="button"
              onClick={() => setLanguage(lang.code)}
              aria-pressed={language === lang.code}
              aria-label={lang.name}
              lang={lang.code}
              className={`px-1 py-2 rounded-sm transition-colors ${focusRing} ${
                language === lang.code ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {lang.code}
            </button>
          </span>
        ))}
      </span>
      <span className="text-text-secondary/50" aria-hidden="true">·</span>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={t(isDark ? 'theme.switchLight' : 'theme.switchDark')}
        title={t(isDark ? 'theme.switchLight' : 'theme.switchDark')}
        className={`px-1 py-2 rounded-sm text-text-secondary hover:text-text-primary transition-colors ${focusRing}`}
      >
        <ScrambleText text={t(isDark ? 'theme.dark' : 'theme.light')} />
      </button>
      <span className="text-text-secondary/50" aria-hidden="true">·</span>
      <button
        type="button"
        onClick={() => {
          onDownloadCV();
          setIsMenuOpen(false);
        }}
        className={`ml-1 py-1 rounded-sm text-text-primary border-b border-accent-signal hover:text-accent-signal-text transition-colors ${focusRing}`}
      >
        <ScrambleText text={t('nav.cv')} />
      </button>
    </>
  );

  return (
    <>
    {isMenuOpen && (
      // Fundo escurecido atrás do menu do celular; tocar fora fecha.
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden animate-fadeIn"
        onClick={() => setIsMenuOpen(false)}
        aria-hidden="true"
      />
    )}
    <nav
      data-vt-nav
      aria-label={t('nav.main')}
      className={`fixed w-full z-50 font-mono border-b transition-[background-color,border-color] duration-200 ${
        solid ? 'bg-bg-primary/90 backdrop-blur-md border-line' : 'bg-transparent border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Três colunas no desktop: o índice fica sempre no centro, mesmo quando o
            caminho do logo cresce (~/higorxyz/projetos/alertasp). */}
        <div className="flex justify-between items-center gap-6 py-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-end lg:pt-4 lg:pb-3.5">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            data-home-link
            aria-label={`higorxyz — ${t('nav.home')}`}
            title={`~/higorxyz${fullPath}`}
            className={`min-w-0 justify-self-start max-w-full truncate text-left text-[15px] lg:text-sm xl:text-[15px] rounded-sm lg:pb-0.5 ${focusRing}`}
          >
            <span className="text-text-secondary">~/</span>
            <span className="font-semibold text-text-primary">higorxyz</span>
            <span className="text-accent-signal-text">{typedPath}</span>
            {typing && (
              <span className="caret-blink inline-block w-[0.5em] h-[1.05em] align-[-0.15em] ml-px bg-accent-signal" aria-hidden="true" />
            )}
          </button>

          <ul className="hidden lg:flex items-end gap-6 xl:gap-8">
            {INDEX_SECTIONS.map((section) => {
              const isActive = activeSection === section.id;
              return (
                <li key={section.id}>
                  <button
                    type="button"
                    onClick={() => handleNavigate(section.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`group flex flex-col items-start leading-tight rounded-sm transition-colors ${focusRing} ${
                      isActive ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    <span
                      className={`text-[11px] transition-colors duration-300 ${isActive ? 'text-accent-signal-text' : 'opacity-70'}`}
                      aria-hidden="true"
                    >
                      {section.number}
                    </span>
                    <span className="relative text-sm">
                      {/* O tracinho existe em todos os itens e só "cresce" no ativo:
                          ao trocar de seção, um encolhe e o outro aparece. */}
                      <span
                        className={`absolute -left-3.5 top-1/2 w-2 h-0.5 bg-accent-signal origin-right transition-transform duration-300 ease-out ${
                          isActive ? 'scale-x-100' : 'scale-x-0'
                        }`}
                        aria-hidden="true"
                      />
                      <ScrambleText text={t(section.navKey).toLowerCase()} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="hidden lg:flex justify-self-end items-center gap-2 text-xs uppercase tracking-[0.08em]">
            {tools}
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className={`lg:hidden shrink-0 px-1 py-2 text-xs uppercase tracking-[0.08em] text-text-primary rounded-sm ${focusRing}`}
            aria-label={isMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? t('nav.close') : t('nav.menu')}
          </button>
        </div>

        {isMenuOpen && (
          <div className="lg:hidden pt-2 pb-4 border-t border-line animate-fadeIn">
            <ul className="flex flex-col">
              {SECTIONS.map((section) => {
                const isActive = activeSection === section.id;
                return (
                  <li key={section.id}>
                    <button
                      type="button"
                      onClick={() => handleNavigate(section.id)}
                      aria-current={isActive ? 'true' : undefined}
                      className={`w-full flex items-baseline gap-4 py-3 text-left rounded-sm transition-colors ${focusRing} ${
                        isActive ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      <span className={`text-xs w-5 ${isActive ? 'text-accent-signal-text' : 'opacity-70'}`} aria-hidden="true">
                        {section.number}
                      </span>
                      <span className="text-base"><ScrambleText text={t(section.navKey).toLowerCase()} /></span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 pt-3 border-t border-line flex items-center gap-2 text-xs uppercase tracking-[0.08em]">
              {tools}
            </div>
          </div>
        )}
      </div>
    </nav>
    </>
  );
};
