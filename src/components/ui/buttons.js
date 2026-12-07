// Sistema de botões do site, numa fonte só (mono) e com o mesmo canto:
//   primary   → a ação principal de cada tela (laranja)
//   secondary → ações de apoio (borda)
//   link      → ações em texto; "muted" para links repetidos em listas
// Usar sempre por aqui, para nenhuma tela inventar um estilo próprio.

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-signal focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary';

const SIZES = {
  md: 'px-5 py-2.5 text-sm',
  sm: 'px-3 py-1.5 text-xs lg:text-sm'
};

const KINDS = {
  primary: 'bg-accent-signal text-on-accent hover:opacity-90',
  secondary: 'border border-line bg-transparent text-text-primary hover:border-accent-signal'
};

// active:scale → o botão "afunda" de leve ao ser clicado (retorno do clique).
export const button = (kind = 'primary', size = 'md') =>
  `group inline-flex items-center justify-center gap-2 rounded-lg font-mono font-semibold transition active:scale-[0.97] motion-reduce:active:scale-100 disabled:opacity-60 disabled:active:scale-100 ${FOCUS} ${SIZES[size]} ${KINDS[kind]}`;

export const textLink = (muted = false, size = 'text-sm') =>
  `inline-flex items-center gap-1.5 rounded font-mono ${size} transition-colors ${FOCUS} ${
    muted ? 'text-text-secondary hover:text-accent-signal-text' : 'text-text-primary hover:text-accent-signal-text'
  }`;
