// Funções puras das animações da home (sem React, sem DOM): testadas em
// tests/motion.test.mjs e usadas pelos componentes que escrevem o estilo
// direto por ref a cada frame de rolagem.

const clamp01 = (value) => Math.min(1, Math.max(0, value));

/**
 * Quanto um elemento já "atravessou" a tela, de 0 a 1.
 * 0 enquanto o topo dele está abaixo de `start * viewport`; 1 quando o fim
 * dele sobe acima de `end * viewport`. Linear entre os dois.
 *
 * @param {number} top - getBoundingClientRect().top
 * @param {number} height - altura do elemento
 * @param {number} viewport - window.innerHeight
 */
export const scrollProgress = (top, height, viewport, { start = 0.85, end = 0.35 } = {}) => {
  if (!(viewport > 0)) return 1;
  const startY = start * viewport;
  const endY = end * viewport - height;
  if (startY === endY) return top <= startY ? 1 : 0;
  return clamp01((startY - top) / (startY - endY));
};

/** Quantos de `total` itens estão acesos para um progresso de 0 a 1. */
export const revealedCount = (progress, total) =>
  total > 0 ? Math.round(clamp01(progress) * total) : 0;

/**
 * Quadro do efeito de digitação num instante: cada linha é digitada, fica
 * inteira por `holdMs`, some por `gapMs` e dá lugar à próxima, em ciclo.
 * @returns {{ index: number, text: string }}
 */
export const typewriterFrame = (lines, elapsedMs, { charMs = 55, holdMs = 1800, gapMs = 350 } = {}) => {
  if (!lines?.length) return { index: 0, text: '' };
  const durations = lines.map((line) => line.length * charMs + holdMs + gapMs);
  const cycle = durations.reduce((sum, d) => sum + d, 0);
  let t = ((Math.max(0, elapsedMs) % cycle) + cycle) % cycle;

  for (let index = 0; index < lines.length; index += 1) {
    if (t < durations[index]) {
      const line = lines[index];
      const typing = line.length * charMs;
      if (t < typing) return { index, text: line.slice(0, Math.floor(t / charMs)) };
      if (t < typing + holdMs) return { index, text: line };
      return { index, text: '' };
    }
    t -= durations[index];
  }
  return { index: 0, text: '' };
};

const timeFormatters = new Map();

/** "HH:MM" no fuso de São Paulo, independente do fuso de quem visita. */
export const formatLocalTime = (date, locale = 'pt-BR') => {
  if (!timeFormatters.has(locale)) {
    timeFormatters.set(locale, new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone: 'America/Sao_Paulo'
    }));
  }
  return timeFormatters.get(locale).format(date);
};

/** true quando o sistema pede menos movimento (falso fora do navegador). */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
