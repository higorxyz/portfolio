import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { flushSync } from 'react-dom';
import { LanguageContext } from './LanguageContext.js';
import { translations } from '../config/translations.js';
import { canTransition } from '../utils/pageTransition.js';

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem('language');
    return saved || 'pt';
  });
  const languageRef = useRef(language);

  useEffect(() => {
    languageRef.current = language;
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
  }, [language]);

  // Trocar de idioma: o texto esmaece do antigo para o novo com um leve
  // desfoque (View Transition, `lang-vt` em index.css, 220 ms) enquanto
  // títulos e menu embaralham (ScrambleText). Sem suporte ou sem movimento,
  // troca na hora.
  const setLanguage = useCallback((next) => {
    if (next === languageRef.current) return;
    if (!canTransition()) {
      setLanguageState(next);
      return;
    }
    const root = document.documentElement;
    root.classList.add('lang-vt');
    const transition = document.startViewTransition(() => {
      flushSync(() => setLanguageState(next));
    });
    transition.finished.finally(() => root.classList.remove('lang-vt'));
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(languageRef.current === 'pt' ? 'en' : 'pt');
  }, [setLanguage]);

  const translate = useCallback((key) => translations[language][key] || key, [language]);

  const value = useMemo(() => ({
    language,
    setLanguage,
    toggleLanguage,
    t: translate
  }), [language, setLanguage, toggleLanguage, translate]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};
