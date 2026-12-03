# Home com mais escala e movimento — plano

**Spec:** docs/superpowers/specs/2026-12-03-home-motion-design.md
**Execução:** nativa (eu implemento, revisão final com o modelo mais capaz).

## Restrições globais

- Sem dependências novas. React 19 + Tailwind 4 + tokens de `src/styles/theme.css`.
- Todo texto visível em `translations.js` (pt e en) ou em config `{ pt, en }`.
- `prefers-reduced-motion: reduce` → estado final, sem animação (CSS e JS).
- Rolagem: um listener passivo + `requestAnimationFrame`, estilos escritos por ref.
- Tema claro funciona (só tokens, sem cor fixa).

## Tarefas

### 1. Funções de movimento — `src/utils/motion.js`
- `scrollProgress(top, height, viewport, { start = 0.85, end = 0.35 })` → 0..1:
  0 quando o topo do elemento está em `start * viewport`, 1 quando o fim do
  elemento passa de `end * viewport`.
- `revealedCount(progress, total)` → inteiro 0..total (`Math.round`).
- `typewriterFrame(lines, elapsedMs, { charMs = 55, holdMs = 1800, gapMs = 350 })`
  → `{ index, text }`: linha atual e o trecho digitado; ciclo infinito.
- `formatLocalTime(date, locale)` → `"HH:MM"` no fuso `America/Sao_Paulo`.
- Teste: `tests/motion.test.mjs` (limites, ciclo, fuso). Escrever antes, ver falhar.

### 2. Seções numeradas + barra lateral
- `src/config/sections.js`: `SECTIONS = [{ id, number, navKey }]` na ordem da spec;
  `sectionNumber(id)`.
- Cabeçalhos de Sobre/Projetos/Habilidades/Contato usam `sectionNumber`.
- `HomePage`: lista de seções do scroll-spy vem de `SECTIONS`; renderiza `SectionRail`.
- `NavigationBar`: itens vêm de `SECTIONS` (inclui Trajetória).
- `src/components/navigation/SectionRail.jsx`: fixa à direita, `hidden lg:flex`,
  botões com `aria-label`, `aria-current` na ativa, rótulo `NN NOME`.
- Teste: ids únicos, números sequenciais 00..05, toda `navKey` existe nas traduções.

### 3. Trajetória
- `src/config/timeline.js`: `TIMELINE = [{ id, org, role:{pt,en}, period:{pt,en},
  place, text:{pt,en}, links? }]` — Audac (Operador), FIAP, Audac (Jovem Aprendiz),
  Prime Printers, do mais recente ao mais antigo.
- `src/components/sections/TimelineSection.jsx` (`id="trajetoria"`), linha base +
  linha laranja com `scaleY(progress)`; cada item acende quando a linha passa dele.
- Teste: pt/en não vazios; sem palavras proibidas; links internos apontam para
  estudos de caso existentes.

### 4. Hero
- Nome em linha própria, `clamp()` grande; selo "Agora"; relógio de São Paulo
  (atualiza a cada 30 s); faixa de tecnologias em loop (pausa no hover,
  `aria-hidden`).
- Card build-log: `$ whoami` + `typewriterFrame` com cursor; diagrama
  `web → api → data` com pulso em CSS; rodapé "OPEN TO INTERNSHIP / JUNIOR ROLES".

### 5. Frase que acende
- `src/components/common/RevealText.jsx`: divide em palavras, opacidade por palavra
  via `scrollProgress` + `revealedCount`. Usada em `skills.noteTitle`.

### 6. Rodapé com nome gigante
- `HIGOR BATISTA` vazado (`-webkit-text-stroke`), preenchimento laranja por
  `background-size` ligado a `scrollProgress`; `aria-hidden`.

### 7. Verificação
- `npm test`, `npm run lint`, `npm run build`.
- Playwright: desktop 1440 e celular 390, tema escuro e claro, reduced motion.
- Revisão final do branch com o modelo mais capaz; corrigir Critical/Important.

## Foco de revisão

1. Celular estreito (320–390 px): nome e rodapé não podem estourar a largura.
2. Reduced motion: nada pode ficar invisível (palavras apagadas, linha sem desenhar).
3. Troca de idioma durante a digitação: o card não pode quebrar nem mostrar índice inválido.
4. Seção ativa: clicar na barra lateral e no menu precisa levar à seção certa (incluindo Trajetória).
5. Tema claro: contraste do texto vazado e das palavras apagadas.
