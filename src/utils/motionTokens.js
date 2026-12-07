// Tokens de movimento para a Web Animations API, os mesmos de :root em
// index.css (--dur-*, --ease-*). O que se repete fica abaixo de 250 ms.

export const DURATION = {
  press: 100,
  fast: 150,
  base: 250,
  slow: 400,
  reveal: 600
};

export const EASING = {
  /** entrar: desacelera forte */
  out: 'cubic-bezier(0.16, 1, 0.3, 1)',
  /** mover algo que já está na tela */
  move: 'cubic-bezier(0.2, 0, 0, 1)',
  /** sair: acelera */
  exit: 'cubic-bezier(0.3, 0, 0.8, 0.15)'
};
