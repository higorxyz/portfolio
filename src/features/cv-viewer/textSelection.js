// Seleção de texto sobre a camada do pdf.js sem "pular" até o fim da página.
//
// Os <span> da camada de texto têm buracos entre si; quando o ponteiro passa
// por um buraco, o navegador estende a seleção até o último nó do bloco.
// O visualizador oficial do pdf.js (TextLayerBuilder, web/pdf_viewer.mjs)
// resolve com um <div class="endOfContent"> que, durante a seleção, cobre a
// camada e é movido para logo depois do ponto onde a seleção termina. Esta é
// uma versão enxuta dessa lógica (sem realce de busca nem permissões).

const textLayers = new Map(); // textLayerDiv → endOfContent
let abortController = null;

const reset = (end, textLayer) => {
  textLayer.append(end);
  end.style.width = '';
  end.style.height = '';
  end.style.userSelect = '';
  textLayer.classList.remove('selecting');
};

const resetAll = () => textLayers.forEach(reset);

const enableGlobalListener = () => {
  if (abortController) return;
  abortController = new AbortController();
  const { signal } = abortController;
  let isPointerDown = false;
  let isFirefox;
  let prevRange;

  document.addEventListener('pointerdown', () => { isPointerDown = true; }, { signal });
  document.addEventListener('pointerup', () => { isPointerDown = false; resetAll(); }, { signal });
  window.addEventListener('blur', () => { isPointerDown = false; resetAll(); }, { signal });
  document.addEventListener('keyup', () => { if (!isPointerDown) resetAll(); }, { signal });

  document.addEventListener('selectionchange', () => {
    const selection = document.getSelection();
    if (selection.rangeCount === 0) {
      resetAll();
      return;
    }

    const active = new Set();
    for (let i = 0; i < selection.rangeCount; i++) {
      const range = selection.getRangeAt(i);
      for (const layer of textLayers.keys()) {
        if (range.intersectsNode(layer)) active.add(layer);
      }
    }
    for (const [layer, end] of textLayers) {
      if (active.has(layer)) layer.classList.add('selecting');
      else reset(end, layer);
    }

    // O Firefox já seleciona direito com o CSS; o truque é para os demais.
    // Lê o endOfContent (user-select: none), como o pdf.js: só o Firefox
    // devolve "none" na propriedade com prefixo -moz-.
    isFirefox ??= getComputedStyle(textLayers.values().next().value)
      .getPropertyValue('-moz-user-select') === 'none';
    if (isFirefox) return;

    const range = selection.getRangeAt(0);
    const modifyStart = prevRange && (
      range.compareBoundaryPoints(Range.END_TO_END, prevRange) === 0 ||
      range.compareBoundaryPoints(Range.START_TO_END, prevRange) === 0
    );
    let anchor = modifyStart ? range.startContainer : range.endContainer;
    if (anchor.nodeType === Node.TEXT_NODE) anchor = anchor.parentNode;

    if (!modifyStart && range.endOffset === 0) {
      do {
        while (anchor && !anchor.previousSibling) anchor = anchor.parentNode;
        anchor = anchor?.previousSibling;
      } while (anchor && !anchor.childNodes.length);
    }

    const layer = anchor?.parentElement?.closest('.textLayer');
    const end = textLayers.get(layer);
    if (end) {
      end.style.width = layer.style.width;
      end.style.height = layer.style.height;
      end.style.userSelect = 'text';
      anchor.parentElement.insertBefore(end, modifyStart ? anchor : anchor.nextSibling);
    }
    prevRange = range.cloneRange();
  }, { signal });
};

/**
 * Liga a seleção corrigida numa camada de texto já desenhada.
 * Devolve a função que desliga (chamar no cleanup do efeito).
 */
export const bindTextSelection = (textLayerDiv) => {
  const end = document.createElement('div');
  end.className = 'endOfContent';
  textLayerDiv.append(end);

  const onMouseDown = () => textLayerDiv.classList.add('selecting');
  textLayerDiv.addEventListener('mousedown', onMouseDown);
  textLayers.set(textLayerDiv, end);
  enableGlobalListener();

  return () => {
    textLayerDiv.removeEventListener('mousedown', onMouseDown);
    textLayers.delete(textLayerDiv);
    if (textLayers.size === 0) {
      abortController?.abort();
      abortController = null;
    }
  };
};
