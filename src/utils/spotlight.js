// Holofote dos cards (index.css, ".spotlight"): passa a posição do mouse,
// relativa ao card, para as variáveis que posicionam o brilho. O retângulo do
// card é medido uma vez e reaproveitado até a página rolar ou mudar de
// tamanho; a escrita acontece no máximo uma vez por quadro. Divide pela escala
// atual porque os cards da pilha de destaques encolhem um pouco.

const cards = new WeakMap();
let epoch = 0;
let listening = false;

const listen = () => {
  if (listening) return;
  listening = true;
  const bump = () => { epoch += 1; };
  window.addEventListener('scroll', bump, { passive: true, capture: true });
  window.addEventListener('resize', bump, { passive: true });
};

export const trackSpotlight = (event) => {
  listen();
  const card = event.currentTarget;
  let state = cards.get(card);
  if (!state) {
    state = { frame: 0, epoch: -1 };
    cards.set(card, state);
  }
  if (state.epoch !== epoch) {
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    state.epoch = epoch;
    state.left = rect.left;
    state.top = rect.top;
    state.scaleX = card.offsetWidth / rect.width;
    state.scaleY = card.offsetHeight / rect.height;
  }
  state.x = event.clientX;
  state.y = event.clientY;
  if (state.frame) return;
  state.frame = requestAnimationFrame(() => {
    state.frame = 0;
    card.style.setProperty('--spot-x', `${(state.x - state.left) * state.scaleX}px`);
    card.style.setProperty('--spot-y', `${(state.y - state.top) * state.scaleY}px`);
  });
};
