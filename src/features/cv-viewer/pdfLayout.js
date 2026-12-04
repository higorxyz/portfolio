// Cálculos do visualizador do currículo — puros, sem React nem pdf.js,
// para rodar em Node nos testes.

export const MIN_SCALE = 0.4;
export const MAX_SCALE = 2;
export const ZOOM_STEP = 0.15;

const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** Devolve a URL só se for absoluta e http/https/mailto; o PDF é dado de fora. */
export const safeLinkHref = (url) => {
  if (typeof url !== 'string' || !url.trim()) return null;
  try {
    const parsed = new URL(url.trim());
    return SAFE_PROTOCOLS.has(parsed.protocol) ? url.trim() : null;
  } catch {
    return null;
  }
};

/** Texto curto do destino: o endereço de e-mail, ou host + caminho. */
export const linkLabel = (href) => {
  if (href.startsWith('mailto:')) return href.slice('mailto:'.length);
  const { host, pathname } = new URL(href);
  return `${host}${pathname}`.replace(/\/+$/, '');
};

/**
 * Caixas CSS (px, relativas à página) dos links do PDF, a partir das
 * anotações de `page.getAnnotations()` e do viewport da escala atual.
 */
export const linkBoxes = (annotations, viewport) =>
  annotations.flatMap((annotation) => {
    if (annotation.subtype !== 'Link') return [];
    const href = safeLinkHref(annotation.url);
    if (!href) return [];
    const [x1, y1, x2, y2] = viewport.convertToViewportRectangle(annotation.rect);
    return [{
      href,
      label: linkLabel(href),
      left: Math.min(x1, x2),
      top: Math.min(y1, y2),
      width: Math.abs(x2 - x1),
      height: Math.abs(y2 - y1)
    }];
  });

/**
 * Escala que faz a página caber na largura disponível. Arredonda para baixo
 * em centésimos: nunca passa da largura e não redesenha por meio pixel.
 */
export const fitScale = (availableWidth, pageWidth) => {
  if (!(pageWidth > 0)) return 1;
  return clamp(Math.floor((availableWidth / pageWidth) * 100) / 100, MIN_SCALE, MAX_SCALE);
};

/** Escala em que o texto do currículo fica legível sem zoom (≈10px). */
export const READABLE_SCALE = 1;
/** Abaixo disso, ajustar à largura deixa o texto pequeno demais (celular). */
const MIN_READABLE_FIT = 0.8;

/**
 * Escala inicial: em telas largas, ajusta à largura; no celular, onde isso
 * daria letras de ~6px, abre a 100% e a página rola para os lados.
 */
export const defaultScale = (fit) => (fit < MIN_READABLE_FIT ? READABLE_SCALE : fit);

/** Limite de área do canvas no Safari do iOS; acima disso ele desenha em branco. */
export const MAX_CANVAS_PIXELS = 2 ** 24;

/**
 * Densidade do canvas: acompanha a tela (nítido em 2x/3x) sem passar de 3
 * nem do limite de área do canvas para uma página de cssWidth × cssHeight.
 */
export const canvasPixelRatio = (dpr, cssWidth = 0, cssHeight = 0) => {
  const ratio = clamp(Number(dpr) || 1, 1, 3);
  const area = cssWidth * cssHeight;
  if (!(area > 0)) return ratio;
  return clamp(Math.min(ratio, Math.sqrt(MAX_CANVAS_PIXELS / area)), 1, 3);
};
