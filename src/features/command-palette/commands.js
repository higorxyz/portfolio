// Lógica pura da paleta de comandos (Ctrl/⌘+K): busca, atalho e navegação
// pelas setas. Sem React, para testar em Node.

/** Minúsculas, sem acento e sem espaço nas pontas ("Trajetória" → "trajetoria"). */
export const normalizeSearch = (text) =>
  String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

/**
 * Filtra os comandos pelo texto digitado. Cada termo precisa aparecer no
 * rótulo ou nas palavras-chave; quem começa com o texto vem primeiro, depois
 * quem tem uma palavra do rótulo começando com ele, e o resto mantém a ordem.
 * @param {{ label: string, keywords?: string }[]} commands
 * @param {string} query
 */
export const filterCommands = (commands, query) => {
  const q = normalizeSearch(query);
  if (!q) return commands;
  const terms = q.split(/\s+/);

  return commands
    .map((command, index) => {
      const label = normalizeSearch(command.label);
      const haystack = `${label} ${normalizeSearch(command.keywords)}`;
      if (!terms.every((term) => haystack.includes(term))) return null;
      let score = 2;
      if (label.startsWith(q)) score = 0;
      else if (label.split(/[\s/·-]+/).some((word) => word.startsWith(terms[0]))) score = 1;
      return { command, index, score };
    })
    .filter(Boolean)
    .sort((a, b) => a.score - b.score || a.index - b.index)
    .map(({ command }) => command);
};

/** Ctrl+K (Windows/Linux) ou ⌘K (Mac), sem Alt nem Shift. */
export const isPaletteShortcut = (event) =>
  Boolean(event.ctrlKey || event.metaKey) &&
  !event.altKey &&
  !event.shiftKey &&
  String(event.key).toLowerCase() === 'k';

/** Próximo item ativo ao apertar uma seta (dá a volta); -1 com lista vazia. */
export const moveActive = (current, step, total) => {
  if (total <= 0) return -1;
  if (current < 0) return step > 0 ? 0 : total - 1;
  return (current + step + total) % total;
};

/** Evento global que abre a paleta (botão do rodapé, por exemplo). */
export const OPEN_PALETTE_EVENT = 'portfolio:open-palette';
/** Evento global que abre o currículo (ouvido pelo useCVPreview). */
export const OPEN_CV_EVENT = 'portfolio:open-cv';
