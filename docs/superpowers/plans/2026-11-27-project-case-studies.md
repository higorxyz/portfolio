# Estudos de caso dos projetos — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Página própria em `/projetos/<slug>` para os 4 projetos em destaque, com capturas, decisões, diagrama e aprendizados, e prévia de link correta no LinkedIn.

**Architecture:** React Router (`BrowserRouter`) no client; `App.jsx` vira o shell de rotas e o conteúdo atual vai para `HomePage`. Dados de cada projeto num módulo ESM puro (`caseStudies.js`), importado tanto pelo app quanto por um script Node pós-build que gera `dist/projetos/<slug>.html` com os metadados de prévia. Rewrite explícito na Vercel.

**Tech Stack:** React 19, Vite 7, Tailwind 4, react-router-dom, Node 24 (`node --test`, sem dependência de teste), Playwright MCP para capturas.

**Spec:** `docs/superpowers/specs/2026-11-27-project-case-studies-design.md`

## Global Constraints

- Slugs: `telaviva`, `ford-vision`, `cleverbudget`, `ecotrack`; rota `/projetos/:slug`.
- Todo texto visível tem `{ pt, en }`; o toggle de idioma existente troca tudo.
- Metadados de prévia em PT; `og:image` = `https://higorxyz.vercel.app/projects/<slug>/og.jpg`.
- Capturas: JPEG em `public/projects/<slug>/`; desktop 1440×900, mobile 390×844, prévia 1200×630 (`og.jpg`).
- Só páginas públicas; nunca usar credenciais (inclusive `admin`/`1234` do EcoTrack).
- Texto só a partir de READMEs/código; `learnings` marcados como rascunho (`draft: true`) para revisão do Higor.
- Usar tokens do tema (`bg-bg-surface`, `border-line`, `text-accent-*`), numeração em mono, respeitar `prefers-reduced-motion`.
- `CaseStudyPage` carregada com `lazy()`; a home não importa imagens de projeto além das capas com `loading="lazy"`.
- Verificação: `npm run lint`, `npm test`, `npm run build`, Playwright no dev server e deploy de preview.

## Review Focus

- Abrir `/projetos/telaviva` direto ou dar F5 → página do projeto, não a home (Task 6 + preview na Task 7).
- Slug inexistente (`/projetos/xyz`) → tela "projeto não encontrado" com link para a home (Task 3).
- Trocar idioma dentro da página do projeto → nenhum texto fica no idioma antigo nem aparece como `undefined` (teste de dados na Task 2).
- Clicar em "Contato" na navbar da página do projeto → home rola até `#contato` mesmo com os cards do GitHub ainda carregando (Task 3).
- Botão voltar do navegador na página do projeto → home na altura de `#projetos` (Task 3).

---

### Task 1: Capturas das páginas públicas

**Files:**
- Create: `public/projects/telaviva/{desktop-home,desktop-title,mobile-home,mobile-title,og}.jpg`
- Create: `public/projects/ford-vision/{desktop-home,mobile-home,og}.jpg`
- Create: `public/projects/ecotrack/{desktop-home,mobile-home,og}.jpg`

**Interfaces:**
- Produces: os arquivos acima (CleverBudget não tem captura; o `og.jpg` dele sai na Task 7).

- [ ] **Step 1:** Com o Playwright MCP, para cada site (`telaviva.vercel.app`, `fordvision-cyber.vercel.app`, `ecotrack1.vercel.app`): viewport 1440×900 → aguardar a rede acalmar → screenshot JPEG da viewport → `desktop-home.jpg`; repetir em 390×844 → `mobile-home.jpg`; 1200×630 → `og.jpg`. No TelaViva, abrir também a página de um título com pôster e salvar `desktop-title.jpg` e `mobile-title.jpg`.
- [ ] **Step 2:** Abrir cada imagem e conferir: sem banner de cookies, sem spinner, sem tela de erro. Refazer o que falhar. Se a tela pública do EcoTrack for só o login, mantê-la (a página vai liderar pelo diagrama).
- [ ] **Step 3:** Conferir tamanhos: `ls -la public/projects/*/` — cada arquivo < 400KB. Se passar, refazer com qualidade menor.
- [ ] **Step 4:** Commit: `git add public/projects && git commit -m "feat(projects): add public screenshots for case studies"`

### Task 2: Dados dos estudos de caso (fonte única)

**Files:**
- Create: `src/config/caseStudies.js`
- Create: `tests/caseStudies.test.mjs`
- Modify: `src/config/featuredProjects.js` (passa a reexportar a partir de `caseStudies.js`), `src/config/index.js`
- Modify: `src/hooks/useGitHubData.js` (usa `CASE_STUDIES` para `CURATED_REPOS`)
- Modify: `src/contexts/LanguageContext.jsx` (remove `featured.<projeto>.*`; adiciona chaves de UI listadas abaixo)
- Modify: `package.json` (`"test": "node --test tests/"`)

**Interfaces:**
- Produces:
  - `export const CASE_STUDIES: CaseStudy[]` (ordem: telaviva, ford-vision, cleverbudget, ecotrack)
  - `export const getCaseStudy(slug: string): CaseStudy | undefined`
  - `CaseStudy = { slug, title, tagline: L, context: L, tech: string[], demo: string|null, github: string, cover: string|null, problem: L, decisions: {title: L, body: L}[], architecture: Diagram, learnings: {text: L, draft: true}[], screenshots: {src, alt: L, device: 'desktop'|'mobile', width, height}[] }`, onde `L = { pt: string, en: string }`
  - `Diagram = { layers: { label: L, nodes: { name: string, note?: L }[] }[] }` — camadas em ordem de fluxo; o componente desenha setas entre camadas consecutivas.
  - Chaves novas no `LanguageContext`: `case.back`, `case.problem`, `case.decisions`, `case.architecture`, `case.learnings`, `case.next`, `case.notFoundTitle`, `case.notFoundText`, `case.backHome`, `case.viewCaseStudy`, `case.openImage`.
- O módulo não importa nada de React nem de assets (o script Node da Task 6 importa ele direto).

- [ ] **Step 1: Escrever o teste** `tests/caseStudies.test.mjs` com `node:test` + `node:assert/strict`:
  - `slugs são exatamente os 4 do spec, sem repetição`
  - `todo campo L tem pt e en não vazios` (percorre o objeto recursivamente)
  - `decisions tem 3 a 4 itens e learnings 2 a 3, todos com draft: true`
  - `todo screenshot.src existe em public/` (`fs.existsSync('public' + src)`) e `cover` existe quando não é null
  - `getCaseStudy('xyz') === undefined` e `getCaseStudy('telaviva').title === 'TelaViva'`
- [ ] **Step 2:** `npm test` → FAIL (módulo não existe).
- [ ] **Step 3:** Escrever `caseStudies.js` com o conteúdo tirado dos READMEs (problema, 3–4 decisões, diagrama conforme o spec, 2–3 aprendizados em rascunho). `cover` = `desktop-home.jpg` de cada um; CleverBudget `cover: null`. Rewire `FEATURED_PROJECTS`/`useGitHubData` (repoName = último segmento de `github`).
- [ ] **Step 4:** `npm test` → PASS; `npm run lint` → sem erros.
- [ ] **Step 5:** Commit: `feat(projects): case study data as single source of truth`

### Task 3: Rotas, shell e navegação

**Files:**
- Modify: `package.json` (dependência `react-router-dom`)
- Modify: `src/main.jsx` (envolve em `BrowserRouter`)
- Modify: `src/App.jsx` → shell: `<Routes>` com `/` → `HomePage` e `/projetos/:slug` → `CaseStudyPage` (lazy, `Suspense`), `*` → `NotFoundPage`
- Create: `src/pages/HomePage.jsx` (conteúdo atual de `App.jsx`)
- Create: `src/pages/NotFoundPage.jsx`
- Create: `src/hooks/useHashScroll.js`
- Modify: `src/components/navigation/NavigationBar.jsx` (prop opcional `homeHref`)

**Interfaces:**
- Produces:
  - `useHashScroll(offset = 70): void` — em `HomePage`, quando `location.hash` existe, rola até o elemento com esse id; tenta de novo por até 1,5s (a cada animation frame) enquanto o elemento não existir ou a altura do documento ainda estiver mudando.
  - `NavigationBar` aceita `onNavigate(section)`; na página de projeto ele recebe `(s) => navigate('/#' + s)`.
  - `CaseStudyPage` (Task 4) é importada via `lazy(() => import('./pages/CaseStudyPage'))` como default export.
  - Rota de projeto com slug inválido renderiza `NotFoundPage` (decidido dentro do `CaseStudyPage` via `getCaseStudy`).
  - Ao mudar de rota para `/projetos/*`, `window.scrollTo(0, 0)`.

- [ ] **Step 1:** `npm install react-router-dom`; mover o corpo de `App.jsx` para `HomePage.jsx` sem mudar comportamento; `App.jsx` só com rotas.
- [ ] **Step 2:** `npm run lint && npm run build` → sem erros; no dev server, home idêntica a antes (seções, navbar, modal de projeto, CV).
- [ ] **Step 3:** Implementar `useHashScroll` e o scroll-to-top da rota de projeto. Verificar no Playwright: abrir `/#contato` → `window.scrollY` perto do topo de `#contato` (±80px) depois do carregamento dos dados do GitHub.
- [ ] **Step 4:** Verificar `/projetos/xyz` → texto de `case.notFoundTitle` e link para `/`.
- [ ] **Step 5:** Commit: `feat(routing): add react-router shell, home page and hash scroll`

### Task 4: Página do estudo de caso

**Files:**
- Create: `src/pages/CaseStudyPage.jsx` (default export)
- Create: `src/components/case-study/ArchitectureDiagram.jsx`
- Create: `src/components/case-study/ScreenshotGallery.jsx` (inclui o lightbox)
- Create: `src/components/case-study/ApiSampleCard.jsx`

**Interfaces:**
- Consumes: `getCaseStudy`, `CASE_STUDIES` (Task 2); `useModalA11y(isOpen, onClose)` e `useBodyScrollLock(isOpen)` existentes; `NavigationBar`.
- Produces:
  - `ArchitectureDiagram({ diagram: Diagram })` — camadas lado a lado (`md:` em diante) com seta entre elas; empilhadas com seta para baixo no celular.
  - `ScreenshotGallery({ screenshots })` — primeira imagem desktop grande (sem `loading="lazy"`), mobile lado a lado, demais com `loading="lazy"`; cada imagem é um `<button aria-label={t('case.openImage')}>`; lightbox com ESC, foco preso, fecha no clique fora.
  - `ApiSampleCard()` — card estilo terminal com `POST /api/v2/auth/login` e resposta JSON com `token` (valor ilustrativo truncado, sem segredo real); usado na página da CleverBudget no lugar das capturas e como capa na home.
  - `CaseStudyPage` atualiza `document.title` para `"<title> — Higor Batista"` e restaura ao sair.

- [ ] **Step 1:** Montar a página na ordem do spec (voltar → cabeçalho → galeria → 01 Problema → 02 Decisões → 03 Arquitetura → 04 Aprendizados → próximo projeto, circular). "Voltar" leva para `/#projetos`.
- [ ] **Step 2:** Playwright em 1036×743 e 390×844 nas 4 páginas: sem rolagem horizontal (`scrollWidth <= innerWidth`), diagrama empilha no celular, lightbox abre/fecha com ESC.
- [ ] **Step 3:** Trocar idioma dentro de `/projetos/ford-vision` e conferir via `document.body.innerText` que não aparece `undefined` nem chave crua `case.`.
- [ ] **Step 4:** `npm run lint && npm run build` → sem erros; `CaseStudyPage` sai em chunk próprio.
- [ ] **Step 5:** Commit: `feat(projects): case study page with gallery, diagram and API sample`

### Task 5: Cards de destaque na home

**Files:**
- Modify: `src/components/sections/FeaturedProjects.jsx`

**Interfaces:**
- Consumes: `CASE_STUDIES`, `ApiSampleCard` (Task 4 — importar só o componente leve, não a página).

- [ ] **Step 1:** Card com capa no topo (`cover` com `loading="lazy"`, `width`/`height`, proporção 16:10, `object-cover object-top`; CleverBudget usa `ApiSampleCard` compacto), título, `tagline`, chips, e o card inteiro como `<Link to={'/projetos/' + slug}>`. "Ver ao vivo"/"Código" continuam como links secundários fora do `<Link>` (sem link dentro de link).
- [ ] **Step 2:** Playwright: clicar no card do TelaViva → URL `/projetos/telaviva`; voltar → home em `#projetos` (±80px).
- [ ] **Step 3:** Commit: `feat(home): featured cards with cover and case study link`

### Task 6: HTML de prévia por projeto (pós-build)

**Files:**
- Create: `scripts/case-study-meta.mjs` — `renderCaseStudyHtml(baseHtml: string, study: CaseStudy, siteUrl: string): string`
- Create: `scripts/generate-case-study-html.mjs` — lê `dist/index.html`, grava `dist/projetos/<slug>.html`
- Create: `tests/caseStudyMeta.test.mjs`
- Modify: `package.json` (`"build": "vite build && node scripts/generate-case-study-html.mjs"`)
- Modify: `vercel.json` (rewrite `{ "source": "/projetos/:slug", "destination": "/projetos/:slug.html" }` antes do catch-all)
- Modify: `public/sitemap.xml` (4 URLs)

**Interfaces:**
- Consumes: `CASE_STUDIES` (Task 2).
- Produces: `renderCaseStudyHtml` troca `<title>`, `meta[name=description]`, `link[rel=canonical]`, `og:url`, `og:title`, `og:description`, `og:image`, `twitter:title`, `twitter:description`, `twitter:image`; escapa `& < > "` nos valores.

- [ ] **Step 1: Teste** `tests/caseStudyMeta.test.mjs` com um `baseHtml` mínimo contendo as 10 tags:
  - `troca título para "TelaViva — Higor Batista"`
  - `og:image é https://higorxyz.vercel.app/projects/telaviva/og.jpg`
  - `canonical e og:url são https://higorxyz.vercel.app/projetos/telaviva`
  - `description usa tagline.pt`
  - `escapa aspas e & no texto` (study com tagline `A "x" & y`)
  - `lança erro se alguma das 10 tags não existir no baseHtml` (protege contra o index.html mudar e o script silenciosamente não trocar nada)
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar `renderCaseStudyHtml` e o gerador.
- [ ] **Step 4:** `npm test` → PASS; `npm run build` → existem os 4 `dist/projetos/*.html` e `grep og:image dist/projetos/ford-vision.html` mostra a URL do Ford Vision.
- [ ] **Step 5:** Commit: `feat(seo): per-project preview HTML generated after build`

### Task 7: Prévia da CleverBudget, verificação final e preview

**Files:**
- Create: `public/projects/cleverbudget/og.jpg`

- [ ] **Step 1:** Dev server com proxy de `/api` para produção (config temporária, apagar depois). Playwright 1200×630 em `/projetos/cleverbudget`, screenshot do `ApiSampleCard` → `public/projects/cleverbudget/og.jpg`.
- [ ] **Step 2:** `npm run lint && npm test && npm run build` → tudo verde.
- [ ] **Step 3:** Commit; push numa branch `feat/case-studies` (preview automático da Vercel). Confirmar com o Higor antes do push.
- [ ] **Step 4:** No preview: `curl -s <preview>/projetos/telaviva | grep og:title` → título do TelaViva; abrir a URL direto no Playwright → página do projeto; `/projetos/xyz` → "não encontrado"; `/` intacta.
- [ ] **Step 5:** Relatar ao Higor com o link do preview e a lembrança de revisar os aprendizados (`draft: true`).
