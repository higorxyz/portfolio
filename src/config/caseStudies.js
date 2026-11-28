// Estudos de caso dos projetos em destaque — resumo (fonte única).
//
// Módulo ESM puro (sem React, sem import de assets): importado pela home
// (cards), pela página de projeto e por scripts/generate-case-study-html.mjs,
// que roda em Node depois do build para gerar o HTML de prévia de link.
// O conteúdo longo de cada projeto fica em caseStudyContent.js, carregado
// só junto com a página do projeto.
//
// Todo texto visível é { pt, en }.

export const CASE_STUDIES = [
  {
    slug: 'alertasp',
    title: 'AlertaSP',
    tagline: {
      pt: 'Alertas de alagamento no trajeto diário, com um LLM que explica incidentes ao cidadão sem deixar dados pessoais chegarem à IA.',
      en: 'Flood alerts on your daily route, with an LLM that explains incidents to citizens without letting personal data reach the AI.'
    },
    context: {
      pt: 'Projeto em grupo · FIAP Global Solution · 2026 — repositório feito por mim',
      en: 'Team project · FIAP Global Solution · 2026 — repository built by me'
    },
    tech: ['.NET 9', 'ASP.NET Core', 'EF Core', 'LLM (Groq)', 'xUnit'],
    demo: null,
    video: 'https://youtu.be/afiyWpdN1nY',
    github: 'https://github.com/higorxyz/AlertaSP',
    cover: '/projects/alertasp/dashboard.jpg'
  },
  {
    slug: 'telaviva',
    title: 'TelaViva',
    tagline: {
      pt: 'Filmes e séries com onde assistir no Brasil, acompanhamento de episódios e lista que funciona offline.',
      en: 'Movies and TV with where-to-watch in Brazil, episode tracking and a watchlist that works offline.'
    },
    context: { pt: 'Projeto pessoal · 2024–2026', en: 'Personal project · 2024–2026' },
    tech: ['Next.js', 'TypeScript', 'TanStack Query', 'PostgreSQL', 'Firebase Auth', 'PWA'],
    demo: 'https://telaviva.vercel.app',
    github: 'https://github.com/higorxyz/telaviva',
    cover: '/projects/telaviva/desktop-home.jpg'
  },
  {
    slug: 'ford-vision',
    title: 'Ford Vision — Cybersecurity',
    tagline: {
      pt: 'Plataforma web e API para o cenário Ford, com foco no que ninguém vê: autenticação, autorização, auditoria e pipeline DevSecOps.',
      en: 'Web platform and API for a Ford scenario, focused on what nobody sees: authentication, authorization, auditing and a DevSecOps pipeline.'
    },
    context: {
      pt: 'Projeto em grupo · Sprint de Cybersecurity, FIAP · 2026 — repositório feito por mim',
      en: 'Team project · Cybersecurity sprint, FIAP · 2026 — repository built by me'
    },
    tech: ['Next.js', 'TypeScript', 'PostgreSQL', 'Zod', 'JWT', 'Semgrep'],
    demo: 'https://fordvision-cyber.vercel.app',
    github: 'https://github.com/higorxyz/fordCyber',
    cover: '/projects/ford-vision/desktop-home.jpg'
  },
  {
    slug: 'cleverbudget',
    title: 'CleverBudget API',
    tagline: {
      pt: 'API REST de finanças pessoais em ASP.NET Core 9, em camadas, com relatórios, metas, recorrência e backup.',
      en: 'Personal finance REST API in ASP.NET Core 9, layered, with reports, goals, recurring transactions and backups.'
    },
    context: { pt: 'Projeto pessoal · 2025', en: 'Personal project · 2025' },
    tech: ['.NET 9', 'ASP.NET Core', 'EF Core', 'PostgreSQL', 'JWT + Identity', 'xUnit'],
    demo: null,
    github: 'https://github.com/higorxyz/CleverBudget',
    cover: null
  },
  {
    slug: 'ecotrack',
    title: 'EcoTrack',
    tagline: {
      pt: 'Consumo de energia por imóvel e do condomínio inteiro, com histórico em gráfico para morador e síndico.',
      en: 'Energy use per unit and for the whole building, with charted history for residents and managers.'
    },
    context: {
      pt: 'Projeto em grupo · FIAP · 2024 — repositório feito por mim',
      en: 'Team project · FIAP · 2024 — repository built by me'
    },
    // Fora dos destaques da home (o AlertaSP ocupa o lugar); a página continua.
    featured: false,
    tech: ['React', 'Firebase', 'Chart.js', 'Tailwind CSS'],
    demo: 'https://ecotrack1.vercel.app',
    github: 'https://github.com/higorxyz/ecoTrack',
    cover: '/projects/ecotrack/desktop-home.jpg'
  }
];

/** Texto que pode ser string (igual nos dois idiomas) ou { pt, en }. */
export const localizeText = (value, language) =>
  typeof value === 'string' ? value : value?.[language] ?? value?.pt;

/** Estudos de caso exibidos nos destaques da home (featured ausente = destaque). */
export const FEATURED_STUDIES = CASE_STUDIES.filter((study) => study.featured !== false);

export const getCaseStudy = (slug) => CASE_STUDIES.find((study) => study.slug === slug);

export const repoNameFromUrl = (url) => url?.split('/').filter(Boolean).pop()?.toLowerCase();

/** Repositórios dos destaques — não se repetem na grade de repositórios da home. */
export const featuredRepoNames = () =>
  new Set(FEATURED_STUDIES.map((study) => repoNameFromUrl(study.github)).filter(Boolean));
