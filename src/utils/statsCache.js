import { parseStatsCache } from './loadingState';

const KEY = 'gh-stats-v1';

/** Números do GitHub da última visita, ou null (sem cache ou sem storage). */
export const readStatsCache = () => {
  try {
    return parseStatsCache(window.localStorage.getItem(KEY));
  } catch {
    return null;
  }
};

/** Junta os valores novos aos guardados (campos ausentes ficam como estavam). */
export const writeStatsCache = (values) => {
  try {
    const next = { ...readStatsCache(), ...values };
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // modo privado ou storage cheio: sem cache, sem problema
  }
};
