import { useState, useRef, useEffect } from 'react';
import { Menu, X, Terminal, FileText } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { useLanguage } from '../../hooks/useLanguage';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { ThemeToggle, LanguageToggle } from '.';

import { SECTIONS } from '../../config/sections';
import { button } from '../ui/buttons';

const SECTION_KEYS = SECTIONS.map((section) => section.id);
const NAV_KEYS = Object.fromEntries(SECTIONS.map((section) => [section.id, section.navKey]));

export const NavigationBar = ({ activeSection, onNavigate, onDownloadCV }) => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const buttonRefs = useRef({});
  const menuButtonRef = useRef(null);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 });

  const handleNavigate = (section) => {
    onNavigate(section);
    setIsMenuOpen(false);
  };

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

  useEffect(() => {
    const updateIndicator = () => {
      const activeEl = buttonRefs.current[activeSection];
      if (activeEl) {
        setIndicatorStyle({
          left: activeEl.offsetLeft,
          width: activeEl.offsetWidth,
          opacity: 1
        });
      } else {
        setIndicatorStyle((prev) => ({ ...prev, opacity: 0 }));
      }
    };

    updateIndicator();
    // A largura dos itens muda quando a fonte web termina de carregar —
    // sem isso o indicador fica na posição calculada com a fonte de fallback.
    document.fonts?.ready.then(updateIndicator);
    window.addEventListener('resize', updateIndicator, { passive: true });
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeSection]);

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
    <nav aria-label={t('nav.main')} className={`fixed w-full z-50 border-b backdrop-blur-md ${
      theme === 'dark' ? 'bg-bg-primary/90 border-line' : 'bg-white/85 border-line'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex justify-between items-center">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            data-home-link
            aria-label={`higorxyz — ${t('nav.home')}`}
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-signal"
          >
            <span className="font-mono text-accent-signal-text text-sm" aria-hidden="true">_</span>
            <Terminal className="text-accent-trace-text w-5 h-5" aria-hidden="true" />
            <span className="text-lg sm:text-xl font-bold text-text-primary tracking-normal">
              higorxyz
            </span>
          </button>

          {/* Desktop Navigation com linha deslizante suave */}
          <div className="relative hidden lg:flex items-center gap-4 lg:gap-7">
            {SECTION_KEYS.map((section) => (
              <button
                key={section}
                ref={(el) => { buttonRefs.current[section] = el; }}
                onClick={() => handleNavigate(section)}
                type="button"
                className={`capitalize py-2 rounded transition-colors duration-300 ease-out text-sm lg:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-signal focus-visible:ring-offset-4 focus-visible:ring-offset-bg-primary ${
                  activeSection === section
                    ? 'text-accent-trace-text font-semibold'
                    : 'text-text-secondary hover:text-accent-trace-text'
                }`}
              >
                {t(NAV_KEYS[section])}
              </button>
            ))}

            {/* Linha indicadora deslizante contínua */}
            <span
              className="absolute bottom-0 h-0.5 bg-accent-signal transition-all duration-300 ease-out pointer-events-none rounded-full"
              style={{
                transform: `translateX(${indicatorStyle.left}px)`,
                width: `${indicatorStyle.width}px`,
                opacity: indicatorStyle.opacity
              }}
              aria-hidden="true"
            />
          </div>

          <div className="hidden lg:flex items-center gap-3 lg:gap-4">
            <LanguageToggle />
            <ThemeToggle />
            <button
              onClick={onDownloadCV}
              type="button"
              className={button('secondary', 'sm')}
            >
              <FileText size={14} className="lg:w-4 lg:h-4" aria-hidden="true" /> {t('about.downloadCV')}
            </button>
          </div>

          <div className="flex items-center gap-3 lg:hidden">
            <LanguageToggle />
            <ThemeToggle />
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="p-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-signal"
              aria-label={isMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="lg:hidden mt-3 pt-3 pb-2 border-t border-line flex flex-col gap-1 animate-fadeIn">
            {SECTION_KEYS.map((section) => (
              <button
                key={section}
                onClick={() => handleNavigate(section)}
                type="button"
                className={`capitalize text-left py-2.5 px-3 rounded-lg transition-colors duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-signal ${
                  activeSection === section
                    ? 'text-accent-trace-text bg-bg-surface font-semibold'
                    : 'text-text-secondary hover:text-accent-trace-text hover:bg-bg-surface/60'
                }`}
              >
                {t(NAV_KEYS[section])}
              </button>
            ))}
            <button
              onClick={() => {
                onDownloadCV();
                setIsMenuOpen(false);
              }}
              type="button"
              className={`mt-2 ${button('secondary')}`}
            >
              <FileText size={16} aria-hidden="true" /> {t('about.downloadCV')}
            </button>
          </div>
        )}
      </div>
    </nav>
    </>
  );
};
