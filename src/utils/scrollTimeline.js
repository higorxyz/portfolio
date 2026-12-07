// Animações guiadas pela rolagem em CSS (animation-timeline): Chrome 115,
// Safari 26 e Firefox 159. Onde não há suporte, o JS por requestAnimationFrame
// continua fazendo o trabalho.
export const supportsScrollTimeline = () =>
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timeline: view()');
