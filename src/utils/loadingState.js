/**
 * Quando mostrar o skeleton de uma carga (diretrizes da Vercel): só depois de
 * `delayMs` (carga rápida não pisca) e, uma vez visível, por pelo menos
 * `minMs`. `pending` diz se o conteúdo ainda deve esperar.
 * @param {number} startMs - quando a carga começou
 * @param {number | null} endMs - quando terminou (null: ainda carregando)
 * @param {number} nowMs - agora
 */
export const skeletonVisibility = (startMs, endMs, nowMs, { delayMs = 200, minMs = 400 } = {}) => {
  const shownAt = startMs + delayMs;
  if (endMs !== null && endMs < shownAt) return { visible: false, pending: false };
  if (nowMs < shownAt) return { visible: false, pending: true };
  if (endMs === null) return { visible: true, pending: true };
  if (nowMs < Math.max(endMs, shownAt + minMs)) return { visible: true, pending: true };
  return { visible: false, pending: false };
};

/**
 * Daqui a quantos ms a regra acima muda de resposta (null: só quando a carga
 * terminar, ou nunca mais). É o que o hook usa para agendar o timer.
 */
export const nextSkeletonCheck = (startMs, endMs, nowMs, { delayMs = 200, minMs = 400 } = {}) => {
  const shownAt = startMs + delayMs;
  if (endMs !== null && endMs < shownAt) return null;
  if (nowMs < shownAt) return shownAt - nowMs;
  if (endMs === null) return null;
  const hideAt = Math.max(endMs, shownAt + minMs);
  return nowMs < hideAt ? hideAt - nowMs : null;
};

const STAT_KEYS = ['publicRepos', 'liveProjects', 'contributions'];

/**
 * Lê os números do GitHub guardados na última visita. Fica só com os campos
 * que são inteiros não negativos; null se não sobrar nenhum.
 * @param {string | null} raw - conteúdo do localStorage
 */
export const parseStatsCache = (raw) => {
  if (!raw) return null;
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object') return null;
  const stats = {};
  STAT_KEYS.forEach((key) => {
    const value = data[key];
    if (Number.isInteger(value) && value >= 0) stats[key] = value;
  });
  return Object.keys(stats).length ? stats : null;
};

/**
 * Quebra um número já formatado ("1.234") em colunas para o contador que
 * rola. A chave é a posição a partir da direita: quando o número ganha um
 * dígito, as unidades continuam na mesma coluna e rolam em vez de remontar.
 */
export const rollingDigits = (text) => {
  const chars = [...String(text)];
  return chars.map((char, index) => ({
    key: `p${chars.length - 1 - index}`,
    char,
    digit: /\d/.test(char) ? Number(char) : null,
  }));
};
