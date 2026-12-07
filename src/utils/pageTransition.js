import { motionEnabled } from './motionEnv';

// Transição de página com View Transitions (card da home → estudo de caso).
// Os nomes de transição (view-transition-name) só existem durante a
// transição: deixá-los fixos faria esses elementos escaparem da revelação
// circular da troca de tema.

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Durante a atualização de uma View Transition o navegador congela a página
// (nem requestAnimationFrame dispara), então a espera usa setTimeout e é
// curta: o código da página nova já foi carregado antes de a transição começar.
const waitFor = async (find, timeoutMs = 400) => {
  const start = performance.now();
  while (performance.now() - start < timeoutMs) {
    const found = find();
    if (found) return found;
    await sleep(16);
  }
  return find();
};

const setName = (element, name) => {
  if (element) element.style.viewTransitionName = name;
};

/** Há suporte e movimento liberado. */
export const canTransition = () =>
  typeof document !== 'undefined' && typeof document.startViewTransition === 'function' && motionEnabled();

/** Clique comum (sem Ctrl/Cmd/Shift/Alt nem botão do meio): abrir em outra aba continua normal. */
export const isPlainClick = (event) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && !event.defaultPrevented;

// A navbar fica parada em toda troca de página (grupo próprio, sem deslizar
// com o resto).
const NAV_NAME = 'site-nav';
const navElement = () => document.querySelector('[data-vt-nav]');

/** Imagem da capa decodificada antes da captura final, com teto curto. */
const decodeCover = async (scope) => {
  const image = scope.querySelector('[data-vt="case-cover"] img');
  if (!image?.decode) return;
  image.loading = 'eager';
  await Promise.race([image.decode().catch(() => {}), sleep(150)]);
};

/**
 * Roda uma troca de página com View Transition. `shared` são os elementos da
 * página atual marcados com data-vt="nome"; `update` navega e devolve o
 * elemento da página nova onde procurar os pares com o mesmo data-vt.
 * `direction` ('next') ativa o deslizamento lateral em index.css.
 */
const runPageTransition = ({ shared, update, direction }) => {
  const root = document.documentElement;
  const names = shared.map((element) => element.dataset.vt);
  shared.forEach((element) => setName(element, element.dataset.vt));
  setName(navElement(), NAV_NAME);
  if (direction) root.dataset.vtDir = direction;
  let named = [];

  const transition = document.startViewTransition(async () => {
    shared.forEach((element) => setName(element, ''));
    setName(navElement(), '');
    const page = await update();
    setName(navElement(), NAV_NAME);
    if (!page) return;
    named = names.map((name) => page.querySelector(`[data-vt="${name}"]`)).filter(Boolean);
    named.forEach((element) => setName(element, element.dataset.vt));
    await decodeCover(page);
  });

  transition.finished.finally(() => {
    named.forEach((element) => setName(element, ''));
    setName(navElement(), '');
    delete root.dataset.vtDir;
  });
  return transition;
};

/**
 * Vai para /projetos/:slug com uma transição. `source` é o elemento (o card)
 * que contém os pedaços compartilhados (data-vt); na página nova, os
 * elementos com o mesmo data-vt viajam até lá. Sem `source`, a página só
 * troca (com `direction: 'next'`, desliza para a esquerda). O código da
 * página é carregado antes de começar: dentro da transição a página fica
 * congelada, então ali só se navega, rola e nomeia.
 */
export const transitionToCaseStudy = async ({ navigate, slug, source = null, preload, direction = null }) => {
  if (preload) await preload().catch(() => {});
  return runPageTransition({
    shared: source ? [...source.querySelectorAll('[data-vt]')] : [],
    direction,
    update: async () => {
      navigate(`/projetos/${slug}`);
      const page = await waitFor(() => document.querySelector(`[data-case-study="${slug}"]`));
      // 'instant': o html tem scroll-behavior: smooth, e a página nova precisa
      // estar no topo já no instante da captura.
      window.scrollTo({ top: 0, behavior: 'instant' });
      return page;
    }
  });
};

/**
 * Volta do estudo de caso para a home com o morph ao contrário: capa e título
 * voltam para o card do projeto, que já aparece na posição dele (na pilha, no
 * lugar em que gruda). O card marca onde rolar com data-return-offset.
 */
export const transitionToHome = ({ navigate, slug, source }) =>
  runPageTransition({
    shared: source ? [...source.querySelectorAll('[data-vt]')] : [],
    update: async () => {
      navigate('/');
      const anchor = await waitFor(() =>
        [...document.querySelectorAll(`[data-return="${slug}"]`)].find((element) => element.getClientRects().length > 0)
      );
      if (!anchor) {
        window.scrollTo({ top: 0, behavior: 'instant' });
        return null;
      }
      const offset = Number(anchor.dataset.returnOffset) || 96;
      window.scrollTo({ top: anchor.getBoundingClientRect().top + window.scrollY - offset, behavior: 'instant' });
      return document.querySelector(`[data-study="${slug}"]`);
    }
  });
