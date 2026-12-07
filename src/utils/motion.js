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

/**
 * Sequência de boot do card build-log: as linhas são digitadas uma vez, uma
 * depois da outra, e tudo para (nada se move sozinho por mais de 5 s, WCAG
 * 2.2.2). `active` é a linha sendo digitada (-1 quando terminou).
 * @returns {{ texts: string[], active: number, done: boolean }}
 */
export const bootLogFrame = (lines, elapsedMs, { startMs = 700, charMs = 24, lineGapMs = 220 } = {}) => {
  if (!lines?.length) return { texts: [], active: -1, done: true };
  let t = elapsedMs - startMs;
  const texts = lines.map(() => '');
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const typing = line.length * charMs;
    if (t < typing) {
      texts[index] = line.slice(0, Math.max(0, Math.floor(t / charMs)));
      return { texts, active: index, done: false };
    }
    texts[index] = line;
    t -= typing;
    if (index < lines.length - 1) {
      if (t < lineGapMs) return { texts, active: index + 1, done: false };
      t -= lineGapMs;
    }
  }
  return { texts, active: -1, done: true };
};

/** Quanto a sequência de boot leva do início ao fim, em ms. */
export const bootLogDuration = (lines, { startMs = 700, charMs = 24, lineGapMs = 220 } = {}) =>
  lines.length
    ? startMs + lines.reduce((sum, line) => sum + line.length * charMs, 0) + (lines.length - 1) * lineGapMs
    : 0;

/** O sinal cruza o fio web → api → data uma vez (ver .wire-pulse em index.css). */
export const BUILD_LOG_PULSE = { delayMs: 1000, durationMs: 1800 };
export const BUILD_LOG_PULSE_END_MS = BUILD_LOG_PULSE.delayMs + BUILD_LOG_PULSE.durationMs;
/** Fração do trajeto em que o sinal chega em cada nó (web, api, data). */
export const BUILD_LOG_NODE_AT = [0, 0.425, 0.85];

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

/**
 * Quadros de um texto sendo "redigitado": apaga de `from` até o prefixo que
 * os dois têm em comum e digita o resto de `to`. Não inclui `from`; termina
 * em `to`. Usado no caminho do logo da navbar.
 */
export const typingSteps = (from = '', to = '') => {
  let common = 0;
  while (common < from.length && common < to.length && from[common] === to[common]) common += 1;
  const steps = [];
  for (let length = from.length - 1; length >= common; length -= 1) steps.push(from.slice(0, length));
  for (let length = common + 1; length <= to.length; length += 1) steps.push(to.slice(0, length));
  return steps;
};

/**
 * De onde um painel deve "nascer" para parecer sair do botão clicado:
 * deslocamento entre os centros (origem − alvo) e a escala inicial, entre
 * 0.1 e 1, proporcional à largura do botão.
 */
export const originTransform = (origin, target) => {
  const dx = origin.left + origin.width / 2 - (target.left + target.width / 2);
  const dy = origin.top + origin.height / 2 - (target.top + target.height / 2);
  const ratio = target.width > 0 ? origin.width / target.width : 1;
  return { dx, dy, scale: Math.min(1, Math.max(0.1, ratio)) };
};

/** Raio para um círculo centrado no clique cobrir a tela inteira. */
export const revealRadius = (x, y, width, height) =>
  Math.hypot(Math.max(x, width - x), Math.max(y, height - y));

/**
 * Pilha de projetos: quanto o card de baixo encolhe e escurece conforme o
 * próximo (que vem por cima) se aproxima do topo dele.
 * @param {number} top - topo do card atual (getBoundingClientRect)
 * @param {number} nextTop - topo do próximo card
 * @param {number} height - altura do card atual
 */
export const stackCover = (top, nextTop, height) => {
  if (!(height > 0)) return { scale: 1, brightness: 1 };
  const covered = clamp01(1 - (nextTop - top) / height);
  return {
    scale: Math.round((1 - covered * 0.05) * 1000) / 1000,
    brightness: Math.round((1 - covered * 0.3) * 1000) / 1000
  };
};

export const SCRAMBLE_GLYPHS = '!<>-_/[]{}=+*^?#01';

/**
 * Um quadro da troca "embaralhada" de texto (usada ao trocar de idioma).
 * Uma frente anda da esquerda para a direita: atrás dela o texto novo já
 * aparece, na faixa dela há símbolos, à frente dela continua o texto antigo.
 * Espaços do texto novo ficam como espaço, para o título não mudar de forma.
 * @param {string} from - texto antigo
 * @param {string} to - texto novo
 * @param {number} progress - 0 (início) a 1 (fim)
 * @param {() => number} [rand] - fonte de aleatoriedade (injetável nos testes)
 */
export const scrambleFrame = (from = '', to = '', progress = 0, rand = Math.random) => {
  if (progress <= 0) return from;
  if (progress >= 1) return to;
  const length = Math.max(from.length, to.length);
  let out = '';
  for (let i = 0; i < length; i++) {
    const scrambleAt = (i / length) * 0.6;
    if (progress >= scrambleAt + 0.4) out += to[i] ?? '';
    else if (progress > scrambleAt) {
      out += to[i] === ' '
        ? ' '
        : SCRAMBLE_GLYPHS[Math.min(SCRAMBLE_GLYPHS.length - 1, Math.floor(rand() * SCRAMBLE_GLYPHS.length))];
    } else out += from[i] ?? '';
  }
  return out;
};

/**
 * FLIP da grade de repositórios: compara as posições (relativas ao
 * container) antes e depois de filtrar. `moved` traz o deslocamento a
 * desfazer (antes − depois); `entered` são os cards que não existiam antes.
 * Cards que saíram não aparecem: já não estão no DOM para animar.
 * @param {Map<string, {left:number, top:number}> | null} before
 * @param {Map<string, {left:number, top:number}>} after
 */
export const flipPlan = (before, after) => {
  const plan = { moved: [], entered: [] };
  if (!before) return plan;
  for (const [key, pos] of after) {
    const prev = before.get(key);
    if (!prev) {
      plan.entered.push(key);
      continue;
    }
    const dx = prev.left - pos.left;
    const dy = prev.top - pos.top;
    if (Math.abs(dx) >= 1 || Math.abs(dy) >= 1) plan.moved.push({ key, dx, dy });
  }
  return plan;
};

/**
 * Atraso (ms) de cada quadradinho na "onda" do gráfico de contribuições:
 * semana a semana da esquerda para a direita, com um leve degrau por dia.
 */
export const waveDelay = (weekIndex, dayIndex, { weekMs = 18, dayMs = 2, maxMs = 500 } = {}) =>
  Math.min(maxMs, weekIndex * weekMs + dayIndex * dayMs);
