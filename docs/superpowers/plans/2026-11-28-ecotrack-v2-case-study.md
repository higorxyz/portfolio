# EcoTrack v2 no portfólio — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** `/projetos/ecotrack` descreve a v2 com capturas da demonstração, e o EcoTrack volta aos destaques como 5º card largo.

**Architecture:** Dados em `caseStudies.js`/`caseStudyContent.js`; regra de card largo como função pura `isWideFeatured(index, total)` em `caseStudies.js`, usada por `FeaturedProjects`.

**Tech Stack:** React 19, Tailwind 4, `node --test`, Playwright MCP.

**Spec:** `docs/superpowers/specs/2026-11-28-ecotrack-v2-case-study-design.md`

## Global Constraints

- Capturas só da demonstração pública (dados fictícios); JPEG ≤ 400 KB; `og.jpg` 1200×630.
- Sem "projeto em grupo"/"feito por mim" (teste existente).
- Chips: `React 18`, `Vite`, `Firebase`, `Chart.js`, `Tailwind CSS`, `Vitest`.
- Aprendizados com `draft: true`.

## Review Focus

- Home com 5 destaques → só o último é largo; com 4 (número par) nenhum é (teste da Task 2).
- Card largo no celular (390 px) → empilhado igual aos outros, sem rolagem horizontal (checagem na Task 3).
- Card largo com foco por teclado → anel de foco no card inteiro, como os outros (checagem na Task 3).
- `/projetos/ecotrack` antigo continua abrindo; "Próximo projeto" a partir do EcoTrack volta ao AlertaSP (checagem na Task 3).
- Troca de idioma → textos do EcoTrack em EN (teste de traduções existente).

---

### Task 1: Capturas

**Files:** Create `public/projects/ecotrack/{sindico,morador,apartamento,celular,og}.jpg`; delete `desktop-home.jpg`, `mobile-home.jpg`.

- [ ] Playwright em ecotrack1.vercel.app → "Conhecer sem cadastro": síndico 1440×900 (capa), morador 1440×900, detalhe de apartamento (janela da fachada), morador no celular 390×844; `og.jpg` 1200×630 do painel do síndico.
- [ ] Conferir visualmente e `ls -la` (≤ 400 KB).

### Task 2: Dados, card largo e testes

**Files:** Modify `src/config/caseStudies.js`, `src/config/caseStudyContent.js`, `src/components/sections/FeaturedProjects.jsx`, `tests/caseStudies.test.mjs`.

- [ ] Testes: destaques = `alertasp, telaviva, ford-vision, cleverbudget, ecotrack`; `isWideFeatured` só no último quando total ímpar; EcoTrack com os chips acima, capa `sindico.jpg`, screenshots novas e sem `desktop-home`/`mobile-home`/`screensSecondary`.
- [ ] `npm test` → FAIL; implementar; `npm test` → PASS; `npm run lint`.
- [ ] Commit.

### Task 3: Verificação e revisão

- [ ] `npm run build`; Playwright 1440×900 e 390×844: home (card largo), `/projetos/ecotrack`, próximo projeto, foco por teclado.
- [ ] Revisão independente; correções com teste; confirmar com o Higor antes do push.
