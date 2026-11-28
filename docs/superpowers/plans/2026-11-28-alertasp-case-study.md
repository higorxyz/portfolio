# Estudo de caso do AlertaSP — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Página `/projetos/alertasp` (LLM com segurança) como primeiro destaque da home, no lugar do EcoTrack, e autoria corrigida nos projetos em grupo.

**Architecture:** Reaproveita a estrutura existente: resumo em `src/config/caseStudies.js`, conteúdo em `src/config/caseStudyContent.js`, página `CaseStudyPage`, prévia por `scripts/generate-case-study-html.mjs`. Um campo `featured` decide quem aparece nos destaques e quem é excluído da grade de repositórios.

**Tech Stack:** React 19, Vite 7, `node --test`, Playwright MCP (conversão das imagens e checagem).

**Spec:** `docs/superpowers/specs/2026-11-28-alertasp-case-study-design.md`

## Global Constraints

- Slug `alertasp`; ordem dos estudos de caso: `alertasp`, `telaviva`, `ford-vision`, `cleverbudget`, `ecotrack`.
- `featured: false` só no EcoTrack; os outros 4 são destaques.
- Contexto PT: "Projeto em grupo · FIAP … · <ano> — repositório feito por mim"; EN: "Team project · FIAP … · <year> — repository built by me" (AlertaSP, Ford Vision, EcoTrack).
- Vídeo: `https://youtu.be/afiyWpdN1nY`, link externo (não embutido).
- O Risco Cidadão é descrito como fórmula, nunca como IA.
- Aprendizados com `draft: true`.
- Imagens JPEG em `public/projects/alertasp/` (≤ 400 KB cada); `og.jpg` 1200×630.

## Review Focus

- Link antigo `/projetos/ecotrack` → continua abrindo a página (teste de rewrite na Task 2 cobre o slug).
- Grade de repositórios → mostra o EcoTrack de novo e não repete o AlertaSP (teste da Task 2).
- "Próximo projeto" a partir do último (EcoTrack) → volta ao AlertaSP sem quebrar (checagem na Task 3).
- Página do AlertaSP sem `demo` → sem botão "Ver ao vivo", com "Ver vídeo" (checagem na Task 3).
- Troca de idioma na página do AlertaSP → nada em PT sobrando nos campos do estudo (teste de traduções existente cobre).

---

### Task 1: Imagens

**Files:** Create `public/projects/alertasp/{dashboard,incidents,og}.jpg`

- [ ] **Step 1:** Baixar de `raw.githubusercontent.com/higorxyz/AlertaSP/HEAD/docs/evidence/` os arquivos `dashboard/02-apos-cenarios.png` e `ai-remediation/01-traducoes-llm.png` para a pasta temporária do projeto (fora do git).
- [ ] **Step 2:** Com o Playwright, abrir cada PNG numa página 1898×1028 e salvar screenshot JPEG (qualidade 82) como `dashboard.jpg` e `incidents.jpg`; `og.jpg` = screenshot 1200×630 do canto superior esquerdo do painel (`dashboard`), escalado para caber o indicador 50/100 e o título.
- [ ] **Step 3:** Conferir as três visualmente e `ls -la` (≤ 400 KB).
- [ ] **Step 4:** Commit `feat(projects): AlertaSP screenshots`.

### Task 2: Dados, destaques e autoria

**Files:**
- Modify: `src/config/caseStudies.js`, `src/config/caseStudyContent.js`, `src/hooks/useGitHubData.js`, `src/components/sections/FeaturedProjects.jsx`, `vercel.json`, `public/sitemap.xml`
- Test: `tests/caseStudies.test.mjs`

**Interfaces:**
- Produces:
  - `CASE_STUDIES[i].featured?: boolean` (ausente = true) e `CASE_STUDIES[i].video?: string`.
  - `export const FEATURED_STUDIES = CASE_STUDIES.filter((s) => s.featured !== false)`.
  - `export const featuredRepoNames(): Set<string>` — nomes de repositório (minúsculos) dos destaques; usado pelo `useGitHubData` no lugar do conjunto atual.
  - Conteúdo `alertasp` no esquema existente (3–4 decisões, ≥ 2 camadas no diagrama, 2–3 aprendizados com `draft: true`, screenshots `dashboard.jpg` e `incidents.jpg` 1898×1028 desktop).

- [ ] **Step 1: Testes** (atualizar/adicionar em `tests/caseStudies.test.mjs`):
  - `slugs são exatamente os 5, na ordem alertasp, telaviva, ford-vision, cleverbudget, ecotrack`.
  - `destaques são os 4 sem o EcoTrack, AlertaSP primeiro` (`FEATURED_STUDIES.map(s => s.slug)`).
  - `featuredRepoNames() inclui alertasp e não inclui ecotrack`.
  - `AlertaSP, Ford Vision e EcoTrack dizem "repositório feito por mim" / "repository built by me"`.
  - `AlertaSP tem video https://youtu.be/afiyWpdN1nY e demo null`.
  - `nenhum texto do AlertaSP chama o Risco Cidadão de IA` (nenhum campo PT contém "Risco Cidadão" na mesma frase que "IA" / "inteligência artificial").
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar os dados e os campos; `FeaturedProjects` usa `FEATURED_STUDIES`; `useGitHubData` usa `featuredRepoNames()`; `vercel.json` ganha `alertasp` na lista de slugs (o teste de rewrite existente exige); `sitemap.xml` ganha a URL.
- [ ] **Step 4:** `npm test` → PASS; `npm run lint` limpo.
- [ ] **Step 5:** Commit `feat(projects): AlertaSP case study replaces EcoTrack in featured; authorship wording`.

### Task 3: Botão de vídeo e verificação na página

**Files:** Modify `src/pages/CaseStudyPage.jsx`, `src/contexts/LanguageContext.jsx` (chave `case.watchVideo`: "Ver vídeo" / "Watch video")

- [ ] **Step 1:** Botão "Ver vídeo" (ícone `PlayCircle`, mesmo estilo de "Ver código", `target="_blank" rel="noopener noreferrer"`) quando `study.video` existir.
- [ ] **Step 2:** `npm run lint && npm test && npm run build`; `dist/projetos/alertasp.html` existe com `og:image` do AlertaSP.
- [ ] **Step 3:** Playwright (dev server com proxy temporário de `/api`), 1036×743 e 390×844: `/projetos/alertasp` renderiza título, 2 imagens, "Ver vídeo" sem "Ver ao vivo"; home mostra 4 destaques com AlertaSP primeiro e o EcoTrack na grade; `/projetos/ecotrack` abre; "Próximo projeto" no EcoTrack leva ao AlertaSP; sem rolagem horizontal no celular.
- [ ] **Step 4:** Commit `feat(projects): watch-video link on case studies`.

### Task 4: Verificação final e preview

- [ ] **Step 1:** `npm run lint && npm test && npm run build`.
- [ ] **Step 2:** Revisão independente da branch.
- [ ] **Step 3:** Confirmar com o Higor e fazer push de `feat/alertasp` para o preview.
