# Home com mais escala e movimento — design curto

Data: 2026-12-03 · Status: aprovado pelo Higor ("gostei dos 6, implemente na ordem que preferir")

## Intenção

Depois de comparar o portfólio com três referências (majd-portfolio.framer.website,
aaftab.is-a.dev, aakarsh-devhq.vercel.app), o Higor gostou da estética, dos layouts
e das animações delas, sem querer perder a identidade própria (blueprint escuro,
JetBrains Mono, laranja `#ff6b35` + verde-água `#4fd1c5`, motivos de terminal).
O que falta hoje é escala (tudo no mesmo tamanho) e movimento ligado à rolagem.

## As seis mudanças (aprovadas)

1. **Hero com mais presença** — nome bem maior em linha própria; selo
   "● Agora: …" com ponto pulsando; hora local de São Paulo em mono; faixa de
   tecnologias em loop no rodapé do hero.
2. **Seção "Trajetória"** (nova, depois de Sobre) — linha do tempo vertical com
   Audac (Operador de Atendimento e Jovem Aprendiz), FIAP e Prime Printers; uma
   linha laranja que se desenha com a rolagem e pontos que acendem.
3. **Barra lateral de seções** — pontos fixos à direita (desktop), rótulo da seção
   atual no formato `02 TRAJETÓRIA`; clicar leva à seção.
4. **Frase que acende palavra por palavra** — "Tecnologia é meio. O problema vem
   primeiro." (Habilidades), ligada à rolagem.
5. **Rodapé com o nome gigante** — `HIGOR BATISTA` em mono vazado, preenchendo de
   laranja conforme o fim da página chega.
   *Trocado depois (2026-12-03, a pedido do Higor, que achou feio) por um fechamento
   no terminal: `$ echo "vamos construir algo útil?"` com cursor e links de contato.*
6. **Diagrama animado do README no hero** — o card "build-log" passa a mostrar
   `$ whoami` com papéis sendo digitados e o diagrama `web → api → data` com um
   pulso correndo, como em `assets/header.svg` do repo do perfil.

## Decisões minhas (o Higor delegou o como)

- Sem dependências novas: animações em CSS e em `requestAnimationFrame` escrevendo
  direto no estilo (sem re-render a cada rolagem), como o `ScrollProgressBar`.
- A lógica de tempo e de rolagem fica em funções puras em `src/utils/motion.js`,
  testadas com `node --test`.
- Conteúdo da Trajetória em `src/config/timeline.js` (`{ pt, en }`), com os fatos
  do currículo atual. Sem "líder", "referência", "mentor", "supervisor" e sem a
  nota "0 a 6" (pedidos do Higor no currículo).
- Seções numeradas a partir de uma lista única (`src/config/sections.js`):
  00 Início, 01 Sobre, 02 Trajetória, 03 Projetos, 04 Habilidades, 05 Contato.
  "Trajetória" entra também no menu do topo.
- `prefers-reduced-motion`: tudo aparece no estado final, sem animação.
- Celular: barra lateral escondida; o resto funciona, com tamanhos ajustados.
- O JSON "current-focus" sai do card do hero (repetia o bloco de código de Sobre).

## Fora do escopo

Cursor personalizado, fundo de partículas 3D, depoimentos, blog, certificados,
mudança de paleta.
