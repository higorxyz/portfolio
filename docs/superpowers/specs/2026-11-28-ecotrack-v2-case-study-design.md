# Estudo de caso do EcoTrack v2 — design curto

Data: 2026-11-28 · Status: aguardando aprovação

## Intenção

O Higor reconstruiu o EcoTrack (repo `higorxyz/ecoTrack`, commit e65578e,
no ar em ecotrack1.vercel.app): modo demonstração sem cadastro, painel de
energia (kWh e R$), fachada do prédio colorida por consumo, cargo de síndico
com regras no Firestore no lugar do admin de senha fixa, 26 testes (Vitest).
A página `/projetos/ecotrack` ainda descreve a v1, só com a tela de login.
Objetivo: página atualizada e o EcoTrack de volta aos destaques da home.

## Decidido pelo Higor

- O EcoTrack volta aos destaques como **5º card, ocupando as duas colunas**
  no desktop; os 4 atuais continuam.
- Sem aviso de autoria nem "projeto em grupo" nos textos (contexto
  continua "FIAP · 2024").

## Abordagens (destaques)

- **A (escolhida):** 5º card largo, imagem à esquerda e texto à direita.
- B: trocar com um dos 4 — perde um projeto dos destaques.
- C: manter fora — esconde a demo sem cadastro, o ponto mais forte.

## Design

- **Card largo genérico:** quando o número de destaques é ímpar, o último
  ocupa `md:col-span-2` com layout horizontal (imagem ~3/5, texto ~2/5);
  no celular, igual aos outros. Sem regra fixa para o EcoTrack.
- **Capturas** da demonstração pública (dados fictícios, condomínio
  "Recanto dos Pássaros"), JPEG em `public/projects/ecotrack/`:
  painel do síndico (capa e `og.jpg`), painel do morador, detalhe de um
  apartamento, celular. Saem as capturas da v1 (`desktop-home`,
  `mobile-home`); `screensSecondary` deixa de existir para o EcoTrack.
- **Conteúdo** (do README e do código): tagline, problema, 3–4 decisões —
  energia por integração trapezoidal ignorando lacunas > 3 h; simulador
  determinístico que alimenta a demo e o seed do Firestore; duas fontes de
  dados (demo e Firebase) com a mesma interface; cargo de síndico com regras
  do Firestore no lugar da senha fixa —, arquitetura em camadas
  (páginas → fontes de dados → Firebase/simulador), aprendizados
  `draft: true`.
- **Chips:** React 18, Vite, Firebase, Chart.js, Tailwind CSS, Vitest.
- Testes: dados do EcoTrack (destaque, capturas, sem v1), card largo só
  quando a contagem é ímpar.

## Fora do escopo

- Mudanças no repositório do EcoTrack.
