// Conteúdo longo de cada estudo de caso (capturas, problema, decisões,
// arquitetura, aprendizados), indexado por slug. Fica fora de
// caseStudies.js para não pesar no bundle da home: só a página do projeto
// (carregada sob demanda) importa este módulo.
//
// O texto vem dos READMEs e do código de cada repositório. Os itens de
// `learnings` são rascunho (draft: true) e precisam da revisão do Higor.

import { getCaseStudy } from './caseStudies.js';

const DESKTOP = { device: 'desktop', width: 1440, height: 900 };
const MOBILE = { device: 'mobile', width: 390, height: 844 };

export const CASE_STUDY_CONTENT = {
  'alertasp': {
    screenshots: [
      {
        src: '/projects/alertasp/dashboard.jpg',
        alt: {
          pt: 'Painel de segurança do AlertaSP com o indicador Risco Cidadão e os incidentes da semana',
          en: 'AlertaSP security dashboard with the Citizen Risk indicator and the week’s incidents'
        },
        device: 'desktop',
        width: 1898,
        height: 1028
      },
      {
        src: '/projects/alertasp/incidents.jpg',
        alt: {
          pt: 'Tabela de incidentes com a explicação para o cidadão gerada pelo modelo de linguagem',
          en: 'Incident table with the citizen-facing explanation written by the language model'
        },
        device: 'desktop',
        width: 1898,
        height: 1028
      }
    ],
    problem: {
      pt: 'Para avisar sobre alagamentos no trajeto que cada pessoa faz todo dia, o sistema precisa guardar CPF, endereço e a localização dos trajetos. O desafio era usar esses dados sem deixá-los escapar para logs, respostas públicas ou para o serviço de IA usado para explicar os incidentes ao cidadão em linguagem simples.',
      en: 'To warn about floods on the route each person takes every day, the system has to store tax IDs, addresses and route locations. The challenge was to use that data without letting it leak into logs, public responses or the AI service used to explain incidents to citizens in plain language.'
    },
    decisions: [
      {
        title: { pt: 'O LLM só redige; quem decide é a política', en: 'The LLM only writes; the policy decides' },
        body: {
          pt: 'Bloquear ou mascarar um dado é decidido antes, por uma política determinística. O modelo de linguagem recebe o incidente já resolvido e só redige o texto: é instruído a explicar, em até três frases, o que foi impedido e por que isso protege o cidadão.',
          en: 'Blocking or masking data is decided first, by a deterministic policy. The language model receives the incident already resolved and only writes the text: it is instructed to explain, in up to three sentences, what was prevented and why that protects the citizen.'
        }
      },
      {
        title: { pt: 'O prompt passa pelo mesmo rastreador', en: 'The prompt goes through the same tracker' },
        body: {
          pt: 'O prompt leva só descritores do incidente (tipo de dado, destino, ação) e, antes de sair, passa pelo rastreador com destino "IA externa". Se o detector encontrar dado pessoal, a chamada não acontece.',
          en: 'The prompt carries only incident descriptors (data type, destination, action) and, before leaving, goes through the tracker with an "external AI" destination. If the detector finds personal data, the call never happens.'
        }
      },
      {
        title: { pt: 'Resposta da IA tratada como não confiável', en: 'AI output treated as untrusted' },
        body: {
          pt: 'A resposta do modelo é validada antes de aparecer no painel. Erros temporários (429, 5xx, timeout) têm retentativa e, em qualquer falha ou sem chave configurada, entra um texto de reserva marcado com a origem "Fallback".',
          en: 'The model’s answer is validated before it reaches the dashboard. Transient errors (429, 5xx, timeouts) are retried and, on any failure or with no key configured, a fallback text marked with the "Fallback" origin is used.'
        }
      },
      {
        title: { pt: 'Dado sensível rastreado do começo ao fim', en: 'Sensitive data tracked end to end' },
        body: {
          pt: 'O dado nasce contaminado, por atributo [Sensitive] no DTO ou por detecção no texto, e viaja dentro de Tainted<T> até a política liberar, mascarar ou bloquear em cada destino. Toda decisão vai para a auditoria sem o valor original, e CPF e endereço ficam cifrados no banco.',
          en: 'Data is born tainted, through a [Sensitive] attribute on the DTO or text detection, and travels inside Tainted<T> until the policy allows, masks or blocks it at each destination. Every decision is audited without the original value, and tax IDs and addresses are encrypted at rest.'
        }
      }
    ],
    architecture: {
      caption: {
        pt: 'O indicador Risco Cidadão do painel é uma fórmula determinística: 100 × (1 − e^(−exposição/K)), com pesos por severidade, tipo de dado e resultado.',
        en: 'The dashboard’s Citizen Risk indicator is a deterministic formula: 100 × (1 − e^(−exposure/K)), weighted by severity, data type and outcome.'
      },
      layers: [
        {
          label: { pt: 'API', en: 'API' },
          nodes: [
            { name: 'ASP.NET Core 9', note: { pt: 'cabeçalhos de segurança; chave de API nos endpoints de segurança', en: 'security headers; API key on security endpoints' } }
          ]
        },
        {
          label: { pt: 'Aplicação', en: 'Application' },
          nodes: [
            { name: { pt: 'Alertas', en: 'Alerts' }, note: { pt: 'ocorrência a até 500 m do trajeto', en: 'occurrence within 500 m of the route' } }
          ]
        },
        {
          label: { pt: 'Segurança', en: 'Security' },
          nodes: [
            { name: { pt: 'Detecção de PII', en: 'PII detection' }, note: { pt: 'seis regras compostas', en: 'six composed rules' } },
            { name: 'Taint Analysis', note: { pt: 'política + auditoria', en: 'policy + audit' } },
            { name: { pt: 'Tradução por LLM', en: 'LLM translation' }, note: { pt: 'com texto de reserva', en: 'with fallback text' } }
          ]
        },
        {
          label: { pt: 'Dados e serviços', en: 'Data and services' },
          nodes: [
            { name: 'EF Core + SQLite', note: { pt: 'campos cifrados', en: 'encrypted fields' } },
            { name: 'Groq', note: { pt: 'API compatível com Chat Completions', en: 'Chat Completions–compatible API' } }
          ]
        }
      ]
    },
    learnings: [
      {
        draft: true,
        text: {
          pt: 'Usar um LLM num produto que guarda dado pessoal começa por decidir o que o modelo não pode ver, antes de escrever o prompt.',
          en: 'Using an LLM in a product that stores personal data starts with deciding what the model must not see, before writing the prompt.'
        }
      },
      {
        draft: true,
        text: {
          pt: 'Ter o texto de reserva desde o início manteve a funcionalidade útil sem chave, sem rede e quando o modelo devolvia resposta vazia.',
          en: 'Having the fallback text from day one kept the feature useful with no key, no network, and when the model returned an empty answer.'
        }
      }
    ]
  },
  'telaviva': {
    screenshots: [
      {
        src: '/projects/telaviva/desktop-home.jpg',
        alt: { pt: 'Página inicial do TelaViva no desktop', en: 'TelaViva home page on desktop' },
        ...DESKTOP
      },
      {
        src: '/projects/telaviva/desktop-title.jpg',
        alt: { pt: 'Página de uma série no desktop', en: 'TV show page on desktop' },
        ...DESKTOP
      },
      {
        src: '/projects/telaviva/mobile-home.jpg',
        alt: { pt: 'Página inicial no celular', en: 'Home page on mobile' },
        ...MOBILE
      },
      {
        src: '/projects/telaviva/mobile-title.jpg',
        alt: { pt: 'Página de uma série no celular', en: 'TV show page on mobile' },
        ...MOBILE
      }
    ],
    problem: {
      pt: 'O site tem dois públicos: amigos que usam todo dia, quase sempre no celular, e quem chega pelo portfólio. Eles precisavam saber onde assistir cada título no Brasil, acompanhar séries episódio por episódio e manter uma lista que não some sem internet nem ao trocar de aparelho. A v2 é uma reescrita completa da primeira versão (React 18 com CRA, guardada na tag v1).',
      en: 'The site has two audiences: friends who use it daily, mostly on their phones, and visitors coming from the portfolio. They needed to know where each title streams in Brazil, track shows episode by episode and keep a watchlist that survives going offline or switching devices. v2 is a full rewrite of the first version (React 18 with CRA, kept under the v1 tag).'
    },
    decisions: [
      {
        title: { pt: 'Toda ação da lista é um comando', en: 'Every watchlist action is a command' },
        body: {
          pt: 'Marcar episódio, dar nota ou remover vira um comando aplicado por um redutor puro. O visitante usa um repositório local (localStorage) e quem tem conta usa o do servidor, que aplica o mesmo comando no Postgres. A interface é otimista e oferece desfazer.',
          en: 'Marking an episode, rating or removing becomes a command applied by a pure reducer. Guests use a local repository (localStorage) and signed-in users use the server one, which applies the same command in Postgres. The UI is optimistic and offers undo.'
        }
      },
      {
        title: { pt: 'Offline sem desfazer o que é mais novo', en: 'Offline without undoing newer changes' },
        body: {
          pt: 'Sem rede, os comandos entram numa fila no IndexedDB, cada um com o horário em que foi feito no aparelho. No servidor, uma linha só é sobrescrita por uma escrita mais nova, e marcas de remoção impedem que uma escrita atrasada recrie algo apagado em outro aparelho.',
          en: 'Without a connection, commands are queued in IndexedDB, each stamped with the time it happened on the device. On the server a row is only overwritten by a newer write, and tombstones stop a late write from recreating something deleted on another device.'
        }
      },
      {
        title: { pt: 'Sessão por cookie, não por token no navegador', en: 'Cookie session instead of a browser token' },
        body: {
          pt: 'O navegador entra com o Firebase e o servidor troca o token por um cookie de sessão httpOnly. Assim as páginas renderizadas no servidor sabem quem é o usuário, e o login do Google passa por um proxy no próprio domínio para funcionar no Safari/iOS sem cookies de terceiros.',
          en: 'The browser signs in with Firebase and the server exchanges the token for an httpOnly session cookie. Server-rendered pages know who the user is, and Google sign-in goes through a same-domain proxy so it works on Safari/iOS without third-party cookies.'
        }
      },
      {
        title: { pt: 'Testes contra um Postgres de verdade', en: 'Tests against a real Postgres' },
        body: {
          pt: 'As regras de domínio (progresso de séries, mesclagem visitante/conta, fila offline) rodam contra o PGlite, um Postgres em memória. O E2E com Playwright cobre desktop e celular, acessibilidade com axe, modo offline e cabeçalhos de segurança, em todo push.',
          en: 'Domain rules (show progress, guest/account merge, offline queue) run against PGlite, an in-memory Postgres. Playwright E2E covers desktop and mobile, axe accessibility checks, offline mode and security headers on every push.'
        }
      }
    ],
    architecture: {
      layers: [
        {
          label: { pt: 'Navegador', en: 'Browser' },
          nodes: [
            { name: 'PWA', note: { pt: 'service worker (Serwist)', en: 'service worker (Serwist)' } },
            { name: 'IndexedDB', note: { pt: 'fila offline por conta', en: 'per-account offline queue' } }
          ]
        },
        {
          label: { pt: 'App', en: 'App' },
          nodes: [
            { name: 'Next.js', note: { pt: 'App Router, rotas finas por domínio', en: 'App Router, thin routes per domain' } },
            { name: 'TanStack Query', note: { pt: 'cache e UI otimista', en: 'cache and optimistic UI' } }
          ]
        },
        {
          label: { pt: 'Servidor', en: 'Server' },
          nodes: [
            { name: { pt: 'Sessão', en: 'Session' }, note: { pt: 'cookie httpOnly (firebase-admin)', en: 'httpOnly cookie (firebase-admin)' } },
            { name: { pt: 'Biblioteca', en: 'Library' }, note: { pt: 'redutor de comandos', en: 'command reducer' } }
          ]
        },
        {
          label: { pt: 'Dados', en: 'Data' },
          nodes: [
            { name: 'PostgreSQL', note: { pt: 'Neon + Drizzle', en: 'Neon + Drizzle' } },
            { name: 'TMDb API', note: { pt: 'chamada só pelo servidor', en: 'server-side only' } }
          ]
        }
      ]
    },
    learnings: [
      {
        draft: true,
        text: {
          pt: 'Sincronizar entre aparelhos é um problema de ordem dos eventos, não de rede: o horário do comando e as marcas de remoção resolveram o que um simples "último a salvar vence" estragaria.',
          en: 'Syncing across devices is an ordering problem, not a network one: command timestamps and tombstones solved what a plain "last write wins" would have broken.'
        }
      },
      {
        draft: true,
        text: {
          pt: 'Reescrever do zero só valeu porque a v1 ficou guardada numa tag: deu para comparar e decidir o que manter com calma.',
          en: 'Rewriting from scratch only paid off because v1 was kept under a tag: I could compare and decide calmly what to keep.'
        }
      }
    ]
  },
  'ford-vision': {
    screenshots: [
      {
        src: '/projects/ford-vision/command.jpg',
        alt: {
          pt: 'Command Center: globo 3D com a rede de concessionárias e os indicadores de retenção',
          en: 'Command Center: 3D globe with the dealer network and retention indicators'
        },
        ...DESKTOP
      },
      {
        src: '/projects/ford-vision/app.jpg',
        alt: {
          pt: 'App do cliente com o modelo 3D do veículo e a saúde de cada componente',
          en: 'Customer app with the 3D vehicle model and the health of each component'
        },
        ...DESKTOP
      },
      {
        src: '/projects/ford-vision/admin-users.jpg',
        alt: {
          pt: 'Gestão de usuários com papéis (usuário, analista, admin) e e-mails mascarados',
          en: 'User management with roles (user, analyst, admin) and masked emails'
        },
        ...DESKTOP
      },
      {
        src: '/projects/ford-vision/admin-audit.jpg',
        alt: {
          pt: 'Trilha de auditoria com eventos de autenticação, IPs mascarados e alerta de consulta em massa',
          en: 'Audit trail with authentication events, masked IPs and a mass-query alert'
        },
        ...DESKTOP
      },
      {
        src: '/projects/ford-vision/mobile-home.jpg',
        alt: { pt: 'Tela de entrada no celular', en: 'Sign-in screen on mobile' },
        ...MOBILE
      }
    ],
    problem: {
      pt: 'A entrega da Sprint pedia uma aplicação web e API (Next.js + PostgreSQL) com perfis de cliente, analista e administrador. O desafio não era a interface: era provar, com evidências executadas, que a aplicação resiste a abuso, protege dados sensíveis e deixa rastro de tudo o que importa. Itens fora da arquitetura entregue (IoT, mobile, ML) foram marcados como N/A em vez de simulados.',
      en: 'The sprint called for a web app and API (Next.js + PostgreSQL) with customer, analyst and admin roles. The challenge was not the UI: it was proving, with executed evidence, that the app resists abuse, protects sensitive data and leaves a trail of everything that matters. Items outside the delivered architecture (IoT, mobile, ML) were marked N/A instead of faked.'
    },
    decisions: [
      {
        title: { pt: 'Barreiras de segurança antes do build', en: 'Security gates before the build' },
        body: {
          pt: 'O workflow do GitHub roda Semgrep (OWASP Top Ten + TypeScript) e TruffleHog no histórico completo antes de compilar. As actions de terceiros ficam fixadas por commit SHA, conferidas com git ls-remote.',
          en: 'The GitHub workflow runs Semgrep (OWASP Top Ten + TypeScript) and TruffleHog over the full history before building. Third-party actions are pinned by commit SHA, checked with git ls-remote.'
        }
      },
      {
        title: { pt: 'Tokens curtos e cookies trancados', en: 'Short-lived tokens, locked-down cookies' },
        body: {
          pt: 'Senha com bcrypt, JWT HS256 com issuer, audience e expiração de 15 minutos, refresh token rotacionado e guardado só como hash. Cookies HTTP-only e SameSite strict, com o de refresh limitado à rota de renovação.',
          en: 'bcrypt passwords, HS256 JWT with issuer, audience and a 15-minute expiry, a rotated refresh token stored only as a hash. HTTP-only, SameSite strict cookies, with the refresh cookie scoped to the refresh route.'
        }
      },
      {
        title: { pt: 'Autorização centralizada no servidor', en: 'Authorization centralized on the server' },
        body: {
          pt: 'Um único requireRole confere cookie, assinatura, sessão ativa e a hierarquia usuario < analista < admin. O administrador não pode rebaixar a si mesmo nem remover o último admin.',
          en: 'A single requireRole checks the cookie, signature, active session and the usuario < analista < admin hierarchy. An admin cannot demote themselves or remove the last admin.'
        }
      },
      {
        title: { pt: 'Limites contra abuso e dado cifrado em repouso', en: 'Abuse limits and encryption at rest' },
        body: {
          pt: 'Rate limit por tipo de rota com bloqueio crescente, trava após 5 falhas de login, corpo JSON limitado em tamanho e profundidade e validação com Zod. Dados sensíveis são gravados com AES-256-GCM e os logs de auditoria ocultam campos como senha, token e e-mail.',
          en: 'Per-route rate limits with growing lockouts, a lock after 5 failed logins, JSON bodies capped in size and depth, and Zod validation. Sensitive data is stored with AES-256-GCM and audit logs redact fields such as password, token and email.'
        }
      }
    ],
    architecture: {
      layers: [
        {
          label: { pt: 'Pipeline', en: 'Pipeline' },
          nodes: [
            { name: 'Semgrep', note: { pt: 'SAST: OWASP Top Ten', en: 'SAST: OWASP Top Ten' } },
            { name: 'TruffleHog', note: { pt: 'segredos no histórico Git', en: 'secrets in Git history' } }
          ]
        },
        {
          label: { pt: 'App', en: 'App' },
          nodes: [
            { name: 'Next.js App Router', note: { pt: 'telas e rotas de API', en: 'pages and API routes' } },
            { name: 'Middleware', note: { pt: 'CSP com nonce por requisição', en: 'per-request CSP nonce' } }
          ]
        },
        {
          label: { pt: 'lib/server', en: 'lib/server' },
          nodes: [
            { name: { pt: 'Auth + sessões', en: 'Auth + sessions' }, note: { pt: 'JWT, refresh rotacionado', en: 'JWT, rotated refresh' } },
            { name: 'RBAC', note: { pt: 'requireRole', en: 'requireRole' } },
            { name: { pt: 'Auditoria', en: 'Audit' }, note: { pt: 'logs estruturados com redaction', en: 'structured, redacted logs' } }
          ]
        },
        {
          label: { pt: 'Dados', en: 'Data' },
          nodes: [{ name: 'PostgreSQL', note: { pt: 'secure_store cifrado (AES-256-GCM)', en: 'encrypted secure_store (AES-256-GCM)' } }]
        }
      ]
    },
    learnings: [
      {
        draft: true,
        text: {
          pt: 'Segurança só convence com evidência: registrar a resposta 429 real, o 403 do RBAC e o teste de cifra valeu mais do que descrever as proteções.',
          en: 'Security only convinces with evidence: recording the real 429 response, the RBAC 403 and the encryption round-trip was worth more than describing the protections.'
        }
      },
      {
        draft: true,
        text: {
          pt: 'Dizer o que não foi feito (N/A, risco residual de style-src) é parte do trabalho, não uma falha dele.',
          en: 'Stating what was not done (N/A items, the residual style-src risk) is part of the work, not a failure of it.'
        }
      }
    ]
  },
  'cleverbudget': {
    // Sem interface própria: a página mostra o playground simulado da API.
    playground: true,
    screenshots: [],
    problem: {
      pt: 'Queria praticar backend além do CRUD: uma API de controle financeiro em que transações, categorias, metas e orçamentos convivem com autenticação, relatórios em PDF e CSV, transações recorrentes e backup com restauração, sem que as regras de negócio dependam do banco ou do framework.',
      en: 'I wanted to practice backend beyond CRUD: a finance API where transactions, categories, goals and budgets live alongside authentication, PDF and CSV reports, recurring transactions and backup with restore, without business rules depending on the database or the framework.'
    },
    decisions: [
      {
        title: { pt: 'Camadas com dependência para dentro', en: 'Layers that depend inward' },
        body: {
          pt: 'Api (controllers), Application (validação com FluentValidation), Core (entidades, DTOs e interfaces) e Infrastructure (EF Core e integrações). A Infrastructure implementa as interfaces do Core, então trocar SQLite por PostgreSQL não toca nas regras.',
          en: 'Api (controllers), Application (FluentValidation), Core (entities, DTOs and interfaces) and Infrastructure (EF Core and integrations). Infrastructure implements Core interfaces, so swapping SQLite for PostgreSQL leaves the rules untouched.'
        }
      },
      {
        title: { pt: 'Trabalho pesado fora da requisição', en: 'Heavy work off the request path' },
        body: {
          pt: 'Serviços em background cuidam de transações recorrentes, alertas e backups agendados com retenção configurável, para que nenhuma requisição espere por isso.',
          en: 'Background services handle recurring transactions, alerts and scheduled backups with configurable retention, so no request waits on them.'
        }
      },
      {
        title: { pt: 'Backup que não vaza o servidor', en: 'Backups that do not leak the server' },
        body: {
          pt: 'Os snapshots são .json.gz, todos os endpoints de backup exigem autenticação e a resposta devolve só o nome do arquivo, sem expor caminhos físicos.',
          en: 'Snapshots are .json.gz, every backup endpoint requires authentication and the response returns only the file name, never physical paths.'
        }
      },
      {
        title: { pt: 'API versionada e testada', en: 'Versioned, tested API' },
        body: {
          pt: 'As rotas vivem em /api/v2 com a v1 mantida como legado, documentadas no Swagger, e os controllers e serviços têm testes com xUnit e Moq.',
          en: 'Routes live under /api/v2 with v1 kept as legacy, documented in Swagger, and controllers and services are covered by xUnit and Moq tests.'
        }
      }
    ],
    architecture: {
      caption: {
        pt: 'As setas mostram o caminho de uma requisição. No código, as dependências apontam para o Core: a Infrastructure implementa as interfaces definidas nele.',
        en: 'Arrows show the path of a request. In code, dependencies point to Core: Infrastructure implements the interfaces defined there.'
      },
      layers: [
        {
          label: { pt: 'Apresentação', en: 'Presentation' },
          nodes: [{ name: 'CleverBudget.Api', note: { pt: 'controllers, Swagger, JWT', en: 'controllers, Swagger, JWT' } }]
        },
        {
          label: { pt: 'Aplicação', en: 'Application' },
          nodes: [{ name: 'CleverBudget.Application', note: { pt: 'validadores (FluentValidation)', en: 'validators (FluentValidation)' } }]
        },
        {
          label: { pt: 'Domínio', en: 'Domain' },
          nodes: [{ name: 'CleverBudget.Core', note: { pt: 'entidades, DTOs, interfaces', en: 'entities, DTOs, interfaces' } }]
        },
        {
          label: { pt: 'Infraestrutura', en: 'Infrastructure' },
          nodes: [
            { name: 'EF Core', note: { pt: 'SQLite (dev) / PostgreSQL (prod)', en: 'SQLite (dev) / PostgreSQL (prod)' } },
            { name: 'Background services', note: { pt: 'recorrência, alertas, backup', en: 'recurring, alerts, backup' } },
            { name: 'Brevo + Cloudinary', note: { pt: 'e-mail e upload de imagens', en: 'email and image upload' } }
          ]
        }
      ]
    },
    learnings: [
      {
        draft: true,
        text: {
          pt: 'Separar em camadas só compensa quando a dependência aponta para dentro; foi isso que tornou os serviços testáveis com mocks.',
          en: 'Layering only pays off when dependencies point inward; that is what made the services testable with mocks.'
        }
      },
      {
        draft: true,
        text: {
          pt: 'Backup e restauração parecem detalhe até você pensar no que o arquivo carrega (usuários, papéis, claims) e em quem pode baixá-lo.',
          en: 'Backup and restore look like a detail until you think about what the file carries (users, roles, claims) and who can download it.'
        }
      }
    ]
  },
  'ecotrack': {
    // A única tela pública é o login: a captura aparece menor e o
    // diagrama/decisões carregam a página.
    screensSecondary: true,
    screenshots: [
      {
        src: '/projects/ecotrack/desktop-home.jpg',
        alt: { pt: 'Tela de entrada do EcoTrack no desktop', en: 'EcoTrack sign-in screen on desktop' },
        ...DESKTOP
      },
      {
        src: '/projects/ecotrack/mobile-home.jpg',
        alt: { pt: 'Tela de entrada no celular', en: 'Sign-in screen on mobile' },
        ...MOBILE
      }
    ],
    problem: {
      pt: 'Em condomínio, o morador só descobre quanto gastou de energia quando a conta chega, e o síndico não enxerga o consumo do prédio por imóvel. A ideia era trocar a planilha por um painel: cada morador vê o próprio consumo e o histórico, e a administração vê o condomínio inteiro.',
      en: 'In a condo, residents only find out how much energy they used when the bill arrives, and the manager cannot see the building’s consumption per unit. The idea was to replace the spreadsheet with a dashboard: each resident sees their own usage and history, and management sees the whole building.'
    },
    decisions: [
      {
        title: { pt: 'Dois painéis, dois papéis', en: 'Two dashboards, two roles' },
        body: {
          pt: 'O morador vê o consumo atual do imóvel, o total do condomínio e o histórico em gráfico de linha. Uma área administrativa, com acesso separado do login dos moradores, mostra o consumo de cada imóvel e permite gerenciar moradores e cargos, como promover um morador a síndico.',
          en: 'Residents see their unit’s current usage, the building total and a line-chart history. A separate admin area, with its own login apart from residents, shows each unit’s consumption and manages residents and roles, such as promoting a resident to building manager.'
        }
      },
      {
        title: { pt: 'Firebase no lugar de um backend próprio', en: 'Firebase instead of a custom backend' },
        body: {
          pt: 'Authentication cuida de cadastro, login e recuperação de senha por e-mail, e o Firestore guarda os dados. Para o tamanho do projeto, isso tirou do caminho servidor, sessão e banco para manter.',
          en: 'Authentication handles sign-up, login and email password recovery, and Firestore stores the data. At this project’s size, that removed a server, sessions and a database to maintain.'
        }
      },
      {
        title: { pt: 'Dados modelados como o prédio', en: 'Data modeled like the building' },
        body: {
          pt: 'No Firestore a hierarquia é condomínio → imóveis → leituras de consumo com data e corrente, o que deixa a consulta de um imóvel e a soma do condomínio diretas.',
          en: 'In Firestore the hierarchy is condo → units → consumption readings with timestamp and current, which keeps per-unit queries and building totals straightforward.'
        }
      }
    ],
    architecture: {
      layers: [
        {
          label: { pt: 'Interface', en: 'Interface' },
          nodes: [
            { name: 'React + Tailwind', note: { pt: 'painel do morador e do admin', en: 'resident and admin dashboards' } },
            { name: 'Chart.js', note: { pt: 'histórico de consumo', en: 'consumption history' } }
          ]
        },
        {
          label: { pt: 'Firebase', en: 'Firebase' },
          nodes: [
            { name: 'Authentication', note: { pt: 'login e recuperação de senha', en: 'login and password recovery' } },
            { name: 'Firestore', note: { pt: 'condomínio → imóveis → leituras', en: 'condo → units → readings' } }
          ]
        }
      ]
    },
    learnings: [
      {
        draft: true,
        text: {
          pt: 'Modelar os dados pensando nas telas (o que o morador e o síndico precisam ver) definiu a estrutura do Firestore antes de qualquer código.',
          en: 'Modeling data around the screens (what residents and managers need to see) defined the Firestore structure before any code.'
        }
      },
      {
        draft: true,
        text: {
          pt: 'Um serviço gerenciado acelera muito, mas a segurança passa a depender de configurar bem as regras do Firestore.',
          en: 'A managed service speeds things up a lot, but security then depends on getting the Firestore rules right.'
        }
      }
    ]
  }
};

/** Resumo + conteúdo de um projeto, ou undefined para slug desconhecido. */
export const getFullCaseStudy = (slug) => {
  const summary = getCaseStudy(slug);
  return summary && CASE_STUDY_CONTENT[slug] ? { ...summary, ...CASE_STUDY_CONTENT[slug] } : undefined;
};
