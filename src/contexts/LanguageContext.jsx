import { useState, useEffect, useMemo, useCallback } from 'react';
import { LanguageContext } from './LanguageContext.js';
import { translations } from '../config/translations.js';

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('language');
    return saved || 'pt';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = useCallback(() => {
    setLanguage(prev => (prev === 'pt' ? 'en' : 'pt'));
  }, []);

  const translate = useCallback((key) => translations[language][key] || key, [language]);

  const value = useMemo(() => ({
    language,
    setLanguage,
    toggleLanguage,
    t: translate
  }), [language, toggleLanguage, translate]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};
