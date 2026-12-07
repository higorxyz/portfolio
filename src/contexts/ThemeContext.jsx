import { useState, useEffect, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { ThemeContext } from './ThemeContext.js';
import { revealRadius } from '../utils/motion';
import { motionEnabled } from '../utils/motionEnv';
import { EASING } from '../utils/motionTokens';
import { THEME_COLORS } from '../config/constants';

const applyThemeClass = (theme) => {
  const root = document.documentElement;
  root.classList.toggle('light-theme', theme === 'light');
  root.classList.toggle('dark-theme', theme !== 'light');
  // Barra do navegador no celular acompanha o fundo do tema.
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'light' ? THEME_COLORS.light : THEME_COLORS.dark);
};

/**
 * Ponto de onde a revelação circular começa: o clique, ou o centro do botão
 * quando ele foi acionado pelo teclado (clientX/Y vêm zerados).
 */
const revealOrigin = (event) => {
  if (event && (event.clientX || event.clientY)) return { x: event.clientX, y: event.clientY };
  const rect = event?.currentTarget?.getBoundingClientRect?.();
  if (rect) return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  return { x: window.innerWidth / 2, y: 0 };
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    return 'dark';
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    applyThemeClass(theme);
  }, [theme]);

  /**
   * Troca o tema. Com View Transitions e movimento liberado, o tema novo se
   * espalha num círculo a partir do clique (`event`); sem isso, troca direto.
   * A classe `theme-vt` limita o CSS do círculo a esta transição, para não
   * afetar as transições de página.
   */
  const toggleTheme = useCallback((event) => {
    const next = document.documentElement.classList.contains('light-theme') ? 'dark' : 'light';
    if (typeof document.startViewTransition !== 'function' || !motionEnabled()) {
      setTheme(next);
      return;
    }
    const { x, y } = revealOrigin(event);
    const root = document.documentElement;
    root.classList.add('theme-vt');
    const transition = document.startViewTransition(() => {
      applyThemeClass(next);
      flushSync(() => setTheme(next));
    });
    transition.ready
      .then(() => {
        const radius = revealRadius(x, y, window.innerWidth, window.innerHeight);
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 480, easing: EASING.out, pseudoElement: '::view-transition-new(root)' }
        );
      })
      .catch(() => {});
    transition.finished.finally(() => root.classList.remove('theme-vt'));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
