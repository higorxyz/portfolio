# Estudos de caso dos projetos em destaque — design

Data: 2026-11-27 · Status: aguardando aprovação

## Intenção

O portfólio parece "uma página só de texto": os 4 projetos em destaque
(TelaViva, Ford Vision, CleverBudget, EcoTrack) não têm nenhuma imagem e o
raciocínio técnico fica espremido num parágrafo. O público é recrutador
(técnico e não técnico) avaliando um candidato a estágio/júnior. Cada
projeto ganha uma **página própria, com link compartilhável**, que mostra o
trabalho (capturas) e como o Higor pensou (problema → decisões → arquitetura
→ aprendizados).

## Objetivos

- Uma página por projeto em `/projetos/<slug>`, acessível direto pela URL.
- Prévia correta ao colar o link no LinkedIn/WhatsApp (título, descrição e
  imagem do projeto), sem depender de JS no crawler.
- Capturas reais das páginas públicas, geradas por automação.
- Cards de destaque na home ganham miniatura e um link "Ver estudo de caso".
- Conteúdo em PT e EN, trocando com o toggle de idioma existente.

## Não objetivos

- Pré-renderizar o conteúdo das páginas em HTML (SSG). O Google executa JS;
  só os metadados de prévia precisam estar no HTML.
- Capturar telas atrás de login (decisão do Higor: só páginas públicas).
- Mudar a grade "todos os repositórios" ou o `ProjectModal` dela.
- Playground da CleverBudget (é o item 2, trabalho separado).

## Anti-objetivos (falharia mesmo funcionando)

- Texto de estudo de caso inventado ou exagerado. Tudo vem dos READMEs e do
  código; o que for opinião/aprendizado pessoal é rascunho para o Higor revisar.
- Páginas que pesem no carregamento da home: a página de projeto e as
  imagens são carregadas sob demanda.
- Link quebrado ao abrir `/projetos/<slug>` direto ou dar F5 nele.

## Restrições

- Stack atual: React 19 + Vite 7 + Tailwind 4, deploy na Vercel, SPA sem
  roteador. `vercel.json` reescreve tudo que não é `/api/` para `/index.html`.
- Sem framework de testes no repo. Verificação = `npm run lint`, `npm run
  build`, checagem no navegador (Playwright) e um deploy de preview.
- Tema claro/escuro e idioma via contextos já existentes; respeitar
  `prefers-reduced-motion`.
- Telas atrás de login: Ford Vision (`/app`, `/admin`…) e EcoTrack (painel).
  CleverBudget não tem interface nem URL pública.

## Abordagens consideradas

| | Como | Troca |
|---|---|---|
| A | React Router só no client | Simples, mas a prévia do link mostra sempre o card genérico do portfólio. |
| **B (escolhida)** | React Router no client + script pós-build que gera um HTML por projeto com os metadados de prévia | Prévia certa, sem refatorar o app; 1 dependência nova. |
| C | SSG completo | Melhor SEO, mas exige refatorar o que depende de `window`/`localStorage` (tema, idioma, parallax). Desproporcional para 4 páginas. |

O Higor escolheu **B**.

## Design

### Rotas

- Dependência: `react-router-dom` (modo declarativo, `BrowserRouter`).
- `/` → home atual (conteúdo de `App.jsx` vira `HomePage`).
- `/projetos/:slug` → `CaseStudyPage`, carregada com `lazy()`.
- Slug desconhecido → página "projeto não encontrado" com link para a home.
- Navbar na página de projeto: os itens levam para `/#<seção>`; a home,
  ao montar com hash, rola até a seção (mesmo offset de 70px usado hoje).
- Voltar da página de projeto para a home rola até `#projetos`.
- Ao entrar numa página de projeto, rolar para o topo.

### Slugs

`telaviva`, `ford-vision`, `cleverbudget`, `ecotrack`.

### Conteúdo (`src/config/caseStudies.js`)

Um objeto por projeto, campos de texto com `{ pt, en }`:

- `slug`, `title`, `tagline` (1 frase), `role`/contexto (ex.: projeto
  pessoal, sprint FIAP), `period` (se o README/git indicar)
- `tech[]`, `demo`, `github`
- `problem` (1 parágrafo)
- `decisions[]` — 3 a 4 itens `{ title, body }`, cada um uma decisão técnica
  concreta com o porquê
- `architecture` — dados do diagrama (abaixo)
- `learnings[]` — 2 a 3 itens. **Rascunho escrito a partir dos READMEs,
  marcado para revisão do Higor antes do merge.**
- `screenshots[]` — `{ src, alt: {pt,en}, device: 'desktop'|'mobile', width, height }`
- `cover` — imagem usada na miniatura da home e na prévia do link

`FEATURED_PROJECTS` passa a derivar de `caseStudies.js` (fonte única); as
chaves `featured.*.why` do `LanguageContext` são substituídas.

### Página de projeto (estrutura)

```
← Voltar para projetos
[tagline em mono]  TÍTULO
contexto · período · chips de tecnologia
[Ver ao vivo] [Ver código]

[ captura principal desktop, grande ]
[ capturas mobile lado a lado, se houver ]

01 / Problema        parágrafo
02 / Decisões        3–4 blocos (título + texto)
03 / Arquitetura     diagrama
04 / Aprendizados    lista curta

[Próximo projeto →]
```

Mesmo sistema visual do site (tokens `bg-surface`, `line`, `accent-*`,
numeração em mono). Imagens com `width`/`height` explícitos,
`loading="lazy"` (exceto a principal), clique abre a imagem em tamanho
real (lightbox simples, ESC fecha, foco preso — reaproveitar
`useModalA11y`).

### Diagrama de arquitetura

Componente `ArchitectureDiagram` orientado a dados, renderizado em HTML/CSS
(não imagem): colunas/camadas de caixas ligadas por setas, cores pelos
tokens do tema, empilha na vertical no celular. Dados por projeto, tirados
dos READMEs:

- TelaViva: Navegador/PWA → React (React Query, cache offline) → API TMDb;
  login opcional sincronizando a lista.
- Ford Vision: pipeline DevSecOps (Commit → Semgrep → TruffleHog → Build →
  Deploy) e app: Next.js App Router → `lib/server` (sessão, RBAC, auditoria)
  → PostgreSQL.
- CleverBudget: API → Application → Domain ← Infrastructure (EF Core,
  Identity/JWT, background services, Cloudinary, Brevo).
- EcoTrack: React + Chart.js → Firebase Auth / Firestore
  (condomínio → imóveis → leituras).

### Capturas

- Geradas com Playwright a partir dos sites no ar, salvas em
  `public/projects/<slug>/` como JPEG (qualidade ~80).
- Desktop 1440×900 e mobile 390×844 onde fizer sentido; uma captura extra
  1200×630 de cada projeto vira a imagem de prévia (`og.jpg`).
- TelaViva: página inicial e página de um título (desktop + mobile).
- Ford Vision: página inicial pública (desktop + mobile).
- EcoTrack: a tela pública que existir (login/landing); se ficar fraca,
  a página lidera pelo diagrama e mostra uma captura menor.
- CleverBudget: sem captura. A "capa" é um card renderizado com um exemplo
  de requisição/resposta (`POST /api/v2/auth/login` → JWT) no estilo
  terminal do site; para a prévia do link, essa capa é capturada da própria
  página de projeto já publicada localmente e salva como `og.jpg`.

### Prévia de link (script pós-build)

- `scripts/generate-case-study-html.mjs`, rodado no `build`
  (`vite build && node scripts/generate-case-study-html.mjs`).
- Lê `dist/index.html`, e para cada projeto grava `dist/projetos/<slug>.html`
  trocando `<title>`, `description`, `canonical`, `og:*` e `twitter:*`
  (texto em PT, `og:image` = `https://higorxyz.vercel.app/projects/<slug>/og.jpg`).
- Dados lidos de um JSON/ESM simples compartilhado com `caseStudies.js`
  (título, tagline PT, slug) para não duplicar.
- `vercel.json`: rewrite explícito `/projetos/:slug` → `/projetos/:slug.html`
  **antes** do catch-all SPA. Verificar num deploy de preview que (1) a URL
  direta abre a página, (2) o HTML servido tem os metadados do projeto,
  (3) slug inexistente cai na SPA e mostra "não encontrado".
- `sitemap.xml` ganha as 4 URLs.

### Home

- Card de destaque: miniatura (`cover`) no topo, título, tagline curta,
  chips; o card inteiro leva para `/projetos/<slug>` (link de verdade,
  `<a>`), com "Ver ao vivo"/"Código" continuando como links secundários.

## Decidido pelo Higor

- Páginas próprias (não modal).
- Abordagem B.
- Só páginas públicas nas capturas; sem usar credenciais.

## Decisões minhas (podem ser corrigidas)

- Slugs e caminho `/projetos/` (em português, igual às âncoras atuais).
- JPEG em vez de WebP (o Playwright só gera PNG/JPEG e não há conversor
  no projeto; evita dependência nova).
- Diagrama em HTML/CSS orientado a dados, não imagem nem lib de diagramas.
- Metadados de prévia só em PT (público principal); a página troca de
  idioma normalmente.
- `react-router-dom` em vez de roteador escrito à mão (padrão de mercado,
  lida com histórico e links; ~15KB gzip, carregado na home).

## Fica para quem constrói

- Quantidade exata de capturas por projeto, conforme o que ficar bom.
- Microinterações da página (hover, transição de imagem), dentro do
  estilo atual e respeitando `prefers-reduced-motion`.
- Texto final de "Decisões" a partir dos READMEs/código.

## Aviso fora do escopo

O README do EcoTrack publica uma senha de administrador (`admin`/`1234`).
Se ela vale em produção, qualquer pessoa entra no painel. Não foi testado
(sem uso de credenciais); recomendado trocar.
