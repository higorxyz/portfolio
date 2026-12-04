import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Download, X, ZoomIn, ZoomOut, FileText } from 'lucide-react';
import Portal from '../common/Portal';
import { useLanguage } from '../../hooks/useLanguage';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useModalA11y } from '../../hooks/useModalA11y';
import { CV_FILES } from '../../config';
import {
  linkBoxes,
  fitScale,
  defaultScale,
  READABLE_SCALE,
  canvasPixelRatio,
  MIN_SCALE,
  MAX_SCALE,
  ZOOM_STEP
} from '../../features/cv-viewer/pdfLayout';
import { bindTextSelection } from '../../features/cv-viewer/textSelection';

let pdfjsPromise;

const loadPdfJs = () => {
  if (!pdfjsPromise) {
    pdfjsPromise = Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url')
    ]).then(([pdfjsLib, worker]) => {
      pdfjsLib.GlobalWorkerOptions.workerSrc = worker.default;
      return pdfjsLib;
    });
  }

  return pdfjsPromise;
};

const isCancellation = (error) =>
  error?.name === 'RenderingCancelledException' || error?.name === 'AbortException';

const roundScale = (value) => Math.round(value * 100) / 100;

// Uma página do PDF: canvas (desenho), camada de texto invisível (seleção e
// leitor de tela) e os links do PDF como <a> posicionados por cima.
// As páginas empilham — serve para currículo de 1 página ou de várias.
const PdfPage = ({ page, scale, TextLayer, docId, onRendered, onError }) => {
  const canvasRef = useRef(null);
  const textLayerRef = useRef(null);
  const [annotations, setAnnotations] = useState([]);

  const viewport = useMemo(() => page.getViewport({ scale }), [page, scale]);
  const links = useMemo(() => linkBoxes(annotations, viewport), [annotations, viewport]);

  useEffect(() => {
    let isMounted = true;
    page
      .getAnnotations()
      .then((items) => {
        if (isMounted) setAnnotations(items);
      })
      .catch((error) => console.error('Erro ao ler os links do currículo:', error));
    return () => {
      isMounted = false;
    };
  }, [page]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const textContainer = textLayerRef.current;
    if (!canvas || !textContainer) return undefined;

    let isMounted = true;
    const ratio = canvasPixelRatio(window.devicePixelRatio, viewport.width, viewport.height);
    canvas.width = Math.floor(viewport.width * ratio);
    canvas.height = Math.floor(viewport.height * ratio);

    const renderTask = page.render({
      canvasContext: canvas.getContext('2d', { alpha: false }),
      viewport,
      transform: ratio === 1 ? null : [ratio, 0, 0, ratio, 0, 0]
    });

    textContainer.replaceChildren();
    const textLayer = new TextLayer({
      textContentSource: page.streamTextContent(),
      container: textContainer,
      viewport
    });

    let unbindSelection = null;
    Promise.all([renderTask.promise, textLayer.render()])
      .then(() => {
        if (!isMounted) return;
        unbindSelection = bindTextSelection(textContainer);
        onRendered(docId);
      })
      .catch((error) => {
        if (!isMounted || isCancellation(error)) return;
        console.error('Erro ao desenhar página do currículo:', error);
        onError(docId);
      });

    return () => {
      isMounted = false;
      renderTask.cancel();
      textLayer.cancel();
      unbindSelection?.();
    };
  }, [page, viewport, TextLayer, docId, onRendered, onError]);

  return (
    <div
      className="relative shrink-0 bg-white shadow-2xl"
      style={{
        width: viewport.width,
        height: viewport.height,
        '--total-scale-factor': scale,
        '--scale-round-x': '1px',
        '--scale-round-y': '1px'
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block w-full h-full" />
      <div ref={textLayerRef} className="textLayer" />
      {links.map((link) => {
        const isWeb = !link.href.startsWith('mailto:');
        return (
          <a
            key={`${link.href}-${link.left}-${link.top}`}
            href={link.href}
            target={isWeb ? '_blank' : undefined}
            rel={isWeb ? 'noopener noreferrer' : undefined}
            aria-label={link.label}
            title={link.label}
            className="absolute z-[2] rounded-sm hover:bg-accent-signal/15 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-signal"
            style={{ left: link.left, top: link.top, width: link.width, height: link.height }}
          />
        );
      })}
    </div>
  );
};

export const CVPreviewModal = ({ isOpen, onClose }) => {
  const { language, t } = useLanguage();
  useBodyScrollLock(isOpen);
  const containerRef = useModalA11y(isOpen, onClose);
  const scrollRef = useRef(null);
  // Cada carga do PDF ganha um id; avisos de páginas de uma carga anterior
  // (troca de idioma) são ignorados.
  const docIdRef = useRef(0);
  const [documentState, setDocumentState] = useState({ pages: [], TextLayer: null, docId: 0 });
  const [renderedCount, setRenderedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  // zoom === null → automático (largura no desktop, legível no celular);
  // número → zoom escolhido.
  const [zoom, setZoom] = useState(null);
  const [fit, setFit] = useState(1);

  const cv = CV_FILES[language] || CV_FILES.pt;
  const { pages, TextLayer, docId } = documentState;
  const scale = zoom ?? defaultScale(fit);
  const isFitWidth = Math.abs(scale - fit) < 0.01;

  useEffect(() => {
    if (!isOpen) {
      setDocumentState({ pages: [], TextLayer: null, docId: 0 });
      return undefined;
    }

    let isMounted = true;
    let loadingTask = null;
    const currentDocId = ++docIdRef.current;
    setIsLoading(true);
    setHasError(false);
    setDocumentState({ pages: [], TextLayer: null, docId: 0 });
    setRenderedCount(0);

    const loadDocument = async () => {
      try {
        const pdfjsLib = await loadPdfJs();
        const response = await fetch(cv.path);
        if (!response.ok) throw new Error('Falha ao carregar o PDF');
        const documentData = await response.arrayBuffer();
        if (!isMounted) return;
        // Cada getDocument cria um Web Worker; destroy() no cleanup o encerra.
        loadingTask = pdfjsLib.getDocument({ data: documentData });
        const pdf = await loadingTask.promise;

        const allPages = await Promise.all(
          Array.from({ length: pdf.numPages }, (_, index) => pdf.getPage(index + 1))
        );

        if (isMounted) {
          setDocumentState({ pages: allPages, TextLayer: pdfjsLib.TextLayer, docId: currentDocId });
        }
      } catch (error) {
        if (!isMounted) return;
        console.error('Erro ao renderizar currículo:', error);
        if (isMounted) {
          setIsLoading(false);
          setHasError(true);
        }
      }
    };

    loadDocument();
    return () => {
      isMounted = false;
      loadingTask?.destroy();
    };
  }, [cv.path, isOpen]);

  // Largura da página mais larga na escala 1 (pontos do PDF).
  const pageWidth = useMemo(
    () => Math.max(0, ...pages.map((page) => page.getViewport({ scale: 1 }).width)),
    [pages]
  );

  // Ajuste à largura: recalcula quando o painel muda de tamanho (janela
  // redimensionada, celular girado). O painel reserva o espaço da barra de
  // rolagem (scrollbar-gutter: stable): sem isso, a barra aparecendo e
  // sumindo mudaria a largura medida e o ajuste entraria em loop.
  useEffect(() => {
    const panel = scrollRef.current;
    if (!panel || !pageWidth) return undefined;

    const update = () => {
      const style = window.getComputedStyle(panel);
      const available =
        panel.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      setFit(fitScale(available, pageWidth));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(panel);
    return () => observer.disconnect();
  }, [pageWidth]);

  const canZoomOut = scale > MIN_SCALE;
  const canZoomIn = scale < MAX_SCALE;

  // Botões no limite usam aria-disabled em vez de disabled: um botão
  // desativado perde o foco e ele cairia fora do modal (focus trap).
  const changeZoom = (delta) =>
    setZoom((current) =>
      roundScale(Math.min(MAX_SCALE, Math.max(MIN_SCALE, (current ?? defaultScale(fit)) + delta)))
    );

  const handlePageRendered = useCallback((id) => {
    if (id === docIdRef.current) setRenderedCount((count) => count + 1);
  }, []);

  const handlePageError = useCallback((id) => {
    if (id === docIdRef.current) setHasError(true);
  }, []);

  useEffect(() => {
    if (pages.length > 0 && renderedCount >= pages.length) {
      setIsLoading(false);
    }
  }, [pages.length, renderedCount]);

  if (!isOpen) return null;

  return (
    <Portal>
      <div
        className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm flex items-center justify-center sm:p-4"
        onClick={onClose}
      >
        <div
          ref={containerRef}
          role="dialog"
          aria-modal="true"
          aria-label={t('cv.label')}
          tabIndex={-1}
          className="bg-bg-surface sm:border sm:border-line sm:rounded-lg w-full max-w-5xl h-full sm:h-[92vh] sm:max-h-[960px] flex flex-col overflow-hidden shadow-2xl outline-none"
          onClick={(event) => event.stopPropagation()}
        >
          <header className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-line bg-bg-surface">
            <span className="text-sm sm:text-base font-mono font-medium text-text-primary truncate">
              <span className="text-accent-signal-text">CV / </span>{t('cv.label')}
            </span>
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => canZoomOut && changeZoom(-ZOOM_STEP)}
                aria-disabled={!canZoomOut}
                aria-label={t('cv.zoomOut')}
                title={t('cv.zoomOut')}
                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-bg-surface-hover text-text-secondary transition-colors aria-disabled:opacity-40 aria-disabled:cursor-default aria-disabled:hover:bg-transparent"
              >
                <ZoomOut size={17} />
              </button>
              {/* A porcentagem alterna entre "ajustar à largura" e o tamanho legível. */}
              <button
                type="button"
                onClick={() => setZoom(isFitWidth ? Math.max(READABLE_SCALE, fit) : fit)}
                aria-label={isFitWidth ? t('cv.readable') : t('cv.fitWidth')}
                title={isFitWidth ? t('cv.readable') : t('cv.fitWidth')}
                className="h-9 px-2 rounded-lg font-mono text-xs text-text-secondary hover:text-text-primary hover:bg-bg-surface-hover min-w-12 text-center transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-signal"
              >
                {Math.round(scale * 100)}%
              </button>
              <button
                type="button"
                onClick={() => canZoomIn && changeZoom(ZOOM_STEP)}
                aria-disabled={!canZoomIn}
                aria-label={t('cv.zoomIn')}
                title={t('cv.zoomIn')}
                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-bg-surface-hover text-text-secondary transition-colors aria-disabled:opacity-40 aria-disabled:cursor-default aria-disabled:hover:bg-transparent"
              >
                <ZoomIn size={17} />
              </button>
              <a
                href={cv.path}
                download={cv.fileName}
                aria-label={t('cv.download')}
                title={t('cv.download')}
                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-bg-surface-hover text-accent-trace-text transition-colors"
              >
                <Download size={18} />
              </a>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('modal.close')}
                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-bg-surface-hover text-text-secondary transition-colors"
              >
                <X size={18} />
              </button>
            </div>
          </header>
          {/* No celular o currículo abre a 100% (legível) e passa da largura da
              tela: avisa que dá para deslizar, para o corte não parecer defeito. */}
          {scale > fit + 0.01 && (
            <p className="sm:hidden flex items-center justify-center gap-2 px-4 py-1.5 border-b border-line bg-bg-surface font-mono text-[11px] text-text-secondary">
              {t('cv.swipeHint')} <span aria-hidden="true">↔</span>
            </p>
          )}

          <div ref={scrollRef} className="relative flex-1 overflow-auto [scrollbar-gutter:stable] bg-bg-primary p-3 sm:p-8">
            {/* w-max + min-w-full: centraliza quando cabe e deixa rolar para os
                dois lados quando o zoom passa da largura. */}
            <div className="min-h-full min-w-full w-max flex flex-col items-center gap-4">
              {TextLayer && pages.map((page, index) => (
                <PdfPage
                  key={index}
                  page={page}
                  scale={scale}
                  TextLayer={TextLayer}
                  docId={docId}
                  onRendered={handlePageRendered}
                  onError={handlePageError}
                />
              ))}

              {isLoading && !hasError && (
                <div className="flex flex-col items-center gap-3 py-24 text-text-secondary">
                  <FileText className="text-accent-trace-text animate-pulse" size={28} />
                  <span className="font-mono text-xs">{t('cv.loading')}</span>
                </div>
              )}
              {hasError && (
                <div className="flex flex-col items-center gap-3 py-24 text-center text-text-secondary">
                  <FileText className="text-accent-signal-text" size={28} />
                  <span className="font-mono text-xs">{t('cv.error')}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
};
