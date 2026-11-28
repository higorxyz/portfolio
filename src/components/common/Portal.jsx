import { createPortal } from 'react-dom';

// O site só roda no navegador (sem SSR), então o portal monta direto no
// primeiro render. Antes ele esperava um efeito (useState + useEffect) para
// montar — e o useModalA11y dos filhos rodava antes disso, com o container
// ainda null: o foco nunca entrava no modal e o Tab não ficava preso.
export default function Portal({ children }) {
  return createPortal(children, document.body);
}
