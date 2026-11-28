# Playground da CleverBudget API — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Playground interativo na página `/projetos/cleverbudget` que simula, no navegador, 6 endpoints reais da CleverBudget API v2 com contratos, status e mensagens fiéis ao código.

**Architecture:** Núcleo em JS puro (`src/features/api-playground/mock/*`) com estado em memória, roteador e handlers por recurso, exposto por um transporte `send(request) → Promise<response>` que no futuro pode ser trocado por HTTP real. Interface React em `ApiPlayground.jsx`, carregada com `lazy()` só na página da CleverBudget.

**Tech Stack:** React 19, Tailwind 4, `node --test` (sem dependência nova), Playwright MCP para checagem visual.

**Spec:** `docs/superpowers/specs/2026-11-28-api-playground-design.md`

## Global Constraints

- Contratos copiados do repositório `higorxyz/CleverBudget` (`main`): nomes de campo em camelCase, enums numéricos (`TransactionType`: Income=1, Expense=2; `CategoryKind`: Essential=0, Discretionary=1, Savings=2, Income=3, Investment=4, Debt=5, Other=6).
- Mensagens de erro da API em português nos dois idiomas; só a interface em volta traduz.
- Corpo JSON é lido sem diferenciar maiúsculas nas chaves (como o System.Text.Json do ASP.NET com `PropertyNameCaseInsensitive`).
- Rótulo visível: simulação no navegador, fiel aos contratos, com link para `https://github.com/higorxyz/CleverBudget`.
- Base ilustrativa do curl: `https://api.cleverbudget.example`.
- Conta demo: `demo@cleverbudget.dev` / `Demo@123`, usuário Ana Souza.
- Nada do playground entra no bundle da home nem das outras páginas de projeto.
- Tokens do tema (`bg-bg-surface`, `border-line`, `text-accent-*`), numeração em mono, `prefers-reduced-motion` respeitado.

## Review Focus

- Corpo com JSON quebrado ou campo com tipo errado (`"amount": "abc"`) → 400 em formato de problema, nunca exceção na página (teste na Task 2).
- `pageSize` enorme ou `page` além do fim → limite de 100 e lista vazia com metadados coerentes (teste na Task 2).
- Resetar depois do login → próxima chamada protegida dá 401 (teste na Task 1).
- Trocar idioma com uma resposta na tela → interface traduz, corpo da resposta continua igual (checagem na Task 4).
- JSON longo no celular (390px) → rola dentro do painel, sem rolagem horizontal da página (checagem na Task 4).

---

### Task 1: Núcleo — estado, token, roteador, transporte e login

**Files:**
- Create: `src/features/api-playground/mock/state.js`, `mock/jwt.js`, `mock/router.js`, `mock/handlers/auth.js`, `src/features/api-playground/transport.js`
- Create: `tests/apiPlayground.core.test.mjs`

**Interfaces:**
- Produces:
  - `createMockTransport({ now = () => new Date(), latency = [120, 300] } = {}) → { send(request), reset() }`
  - `request = { method: string, path: string, query?: Record<string,string>, headers?: Record<string,string>, body?: string }` (body é o texto cru digitado)
  - `response = { status: number, statusText: string, headers: Record<string,string>, body: object|null, durationMs: number }`
  - `createInitialState(now: Date) → { user, categories: CategoryResponseDto[], transactions: Transaction[], nextTransactionId: number, issuedTokens: Set<string> }`
  - `issueToken(user, now) → { token: string, expiresAt: string }`; JWT com header `{"alg":"HS256","typ":"JWT"}`, payload com `sub`, `email`, `exp`, `iss: "CleverBudget"`; assinatura = base64url de bytes aleatórios.
  - Router: `defineRoute(method, pattern, handler, { auth = true })`; `pattern` aceita `{id}`; handler recebe `{ state, params, query, body, now }` e devolve `{ status, body?, headers? }`.
  - Rota protegida sem `Authorization: Bearer <token emitido>` → `{ status: 401, body: null, headers: { 'WWW-Authenticate': 'Bearer' } }`.
  - Caminho desconhecido → 404 sem corpo; caminho conhecido com método errado → 405 sem corpo, header `Allow`.
  - `parseJsonBody(text) → { ok: true, value } | { ok: false }` (texto vazio → `{ ok: true, value: null }`).
  - `problem(errors, path) → { status: 400, body: { title: 'Erro de validação', status: 400, detail: 'Um ou mais campos estão inválidos.', instance: path, errors }, headers: { 'Content-Type': 'application/problem+json' } }`
  - Seed: categorias id 1–6 — Salário (kind 3), Alimentação (0), Transporte (0), Moradia (0), Lazer (1), Investimentos (4) — cada uma com `icon`, `color` hex, `isDefault: true`, `segment`, `tags: []`, `createdAt`; 8 transações entre o mês corrente e o anterior relativo a `now`, ids 1–8 (`nextTransactionId = 9`).

- [ ] **Step 1: Escrever os testes** em `tests/apiPlayground.core.test.mjs` com `now` fixo (`new Date('2026-11-15T12:00:00Z')`) e `latency: [0, 0]`:
  - `login com a conta demo → 200 com token, email, firstName, lastName, expiresAt` (exatamente essas 5 chaves; `expiresAt` = now + 60 min).
  - `login errado → 401 { message: 'E-mail ou senha incorretos. Verifique seus dados e tente novamente.', errorCode: 'INVALID_CREDENTIALS' }`.
  - `email do login sem diferenciar maiúsculas na chave` (corpo `{"Email":..., "PASSWORD":...}` → 200).
  - `GET /api/v2/categories sem token → 401 sem corpo e WWW-Authenticate: Bearer`; com `Bearer abc` → 401.
  - `rota desconhecida → 404`; `PUT /api/v2/auth/login → 405 com Allow: POST`.
  - `token tem 3 partes base64url e payload com email da conta demo`.
  - `reset() invalida o token: chamada protegida depois do reset → 401`.
- [ ] **Step 2:** `npm test` → FAIL (módulos não existem).
- [ ] **Step 3:** Implementar os arquivos listados. `durationMs` sorteado dentro de `latency`; `send` espera esse tempo (`setTimeout`) antes de resolver. `statusText` pelos nomes HTTP padrão (200 OK, 201 Created, 204 No Content, 400 Bad Request, 401 Unauthorized, 404 Not Found, 405 Method Not Allowed).
- [ ] **Step 4:** `npm test` → PASS; `npm run lint` limpo.
- [ ] **Step 5:** Commit `feat(playground): mock core — state, jwt, router, transport, login`.

### Task 2: Categorias e transações (validação fiel)

**Files:**
- Create: `src/features/api-playground/mock/handlers/categories.js`, `mock/handlers/transactions.js`, `mock/validation.js`, `mock/paging.js`
- Create: `tests/apiPlayground.transactions.test.mjs`

**Interfaces:**
- Consumes: `defineRoute`, `parseJsonBody`, `problem`, estado da Task 1.
- Produces:
  - `paginate(items, page, pageSize) → { items, page, pageSize, totalCount, totalPages, hasPreviousPage, hasNextPage }` (`totalPages = ceil(totalCount / pageSize)`; `pageSize` limitado a 100; `page` < 1 vira 1).
  - `validateCreateTransaction(dto, now) → Record<string, string[]>` (vazio = válido). Chaves e mensagens, nesta ordem, acumulando todas as que falharem:
    - `Amount`: `> 0` → "Valor deve ser maior que zero."; `<= 1000000` → "Valor não pode ser maior que 1.000.000."
    - `Type`: 1 ou 2 → "Tipo de transação inválido."
    - `Description`: não vazia → "Descrição é obrigatória."; `length >= 3` (só se não for null) → "Descrição deve ter pelo menos 3 caracteres."; `<= 500` → "Descrição não pode ter mais de 500 caracteres."
    - `CategoryId`: `> 0` → "Categoria é obrigatória."
    - `Date`: presente → "Data é obrigatória."; `<= now + 1 dia` → "Data não pode ser no futuro."
  - Tipo errado num campo (ex.: `amount: "abc"`) ou JSON quebrado → `problem({ '$': ['O corpo da requisição contém JSON inválido.'] }, path)` sem rodar o validador.
  - `TransactionResponseDto`: `id, amount, type, description, categoryId, categoryName, categoryIcon, categoryColor, date, createdAt, category: { id, name, icon, color, kind, segment, tags }`.
  - Rotas: `GET /api/v2/categories` (paginado, `pageSize` padrão 20, ordem por `name` asc), `GET /api/v2/transactions` (`page`=1, `pageSize`=10, `sortBy` ∈ date|amount|description (padrão date), `sortOrder` asc|desc (padrão desc), `type`, `categoryId`, `q` busca na descrição sem diferenciar maiúsculas), `POST /api/v2/transactions` (201 + header `Location: /api/v2/transactions/{id}`; categoria fora do usuário → 400 `{ message: 'Categoria inválida ou não pertence ao usuário.' }`), `DELETE /api/v2/transactions/{id}` (204; inexistente → 404 `{ message: 'Transação não encontrada.' }`).

- [ ] **Step 1: Testes** em `tests/apiPlayground.transactions.test.mjs` (login antes, mesmo `now` fixo):
  - `GET categories → 6 categorias ordenadas por nome, com metadados de página`.
  - `GET transactions padrão → 8 itens, page 1, pageSize 10, totalPages 1, ordem por data desc`.
  - `filtro type=2 só despesas; q=mercado acha pela descrição; categoryId filtra`.
  - `pageSize=500 vira 100; page=99 → items vazio, totalCount 8, hasNextPage false`.
  - Uma asserção por regra do validador, com a mensagem exata, mais `descrição vazia gera "obrigatória" e "pelo menos 3"` e `corpo vazio acumula Amount, Type, Description, CategoryId, Date`.
  - `400 de validação tem title, status, detail, instance e Content-Type application/problem+json`.
  - `amount "abc" → 400 com errors["$"]`; `JSON quebrado → 400 com errors["$"]`.
  - `categoryId 999 → 400 com a mensagem de categoria inválida`.
  - `POST válido → 201, Location e TransactionResponseDto completo; aparece no GET; DELETE → 204; DELETE de novo → 404`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npm test` → PASS; lint limpo.
- [ ] **Step 5:** Commit `feat(playground): categories and transactions with faithful validation`.

### Task 3: Resumo, catálogo de endpoints e curl

**Files:**
- Create: `src/features/api-playground/mock/handlers/reports.js`, `src/features/api-playground/endpoints.js`, `src/features/api-playground/curl.js`
- Create: `tests/apiPlayground.reports.test.mjs`

**Interfaces:**
- Produces:
  - `GET /api/v2/reports/summary?startDate&endDate` → `SummaryReportDto` com a mesma fórmula do `ReportService.GetSummaryAsync`: `end = endDate ?? now`; `start = startDate ?? end - 1 mês`; troca se `start > end`; período anterior de mesmo tamanho; `totalIncome`, `totalExpenses`, `balance`, `transactionCount`, `startDate`, `endDate`, `incomeChangePercentage`/`expenseChangePercentage`/`balanceChangePercentage` via `pct(cur, prev) = prev == 0 ? (cur == 0 ? 0 : 100) : round2((cur - prev) / |prev| * 100)`, `averageDailySpend = round2(totalExpenses / max(1, dias))`, `savingsRatePercentage = totalIncome > 0 ? round2(balance / totalIncome * 100) : 0`.
  - `ENDPOINTS: Array<{ id, group: 'auth'|'categories'|'transactions'|'reports', method, path, label: {pt,en}, description: {pt,en}, auth: boolean, query?: Array<{ name, example }>, pathParams?: Array<{ name, example }>, exampleBody?: object, step?: 1|2|3 }>` — os 6 endpoints; passos: 1 = login, 2 = POST transactions, 3 = summary. O corpo de exemplo do POST usa `categoryId: 2`, `type: 2`, `amount: 89.9`, `description: 'Mercado da semana'` e a data de hoje (gerada ao selecionar, não fixa no catálogo).
  - `buildCurl(request, baseUrl = 'https://api.cleverbudget.example') → string`: `curl -X METHOD 'URL?query'`, um `-H 'Name: value'` por header, `-d '<body>'` quando houver corpo; aspas simples internas escapadas como `'\''`.
- [ ] **Step 1: Testes** em `tests/apiPlayground.reports.test.mjs`:
  - `resumo padrão com o seed bate com cálculo manual` (valores esperados escritos no teste a partir do seed).
  - `criar despesa de 100 aumenta totalExpenses em 100 e reduz balance em 100`; `apagar volta ao valor anterior`.
  - `startDate > endDate é invertido`.
  - `buildCurl com body e Authorization gera exatamente` (string esperada literal) e `escapa aspas simples do corpo`.
  - `ENDPOINTS tem os 6 endpoints, cada label/description com pt e en, passos 1–3 únicos`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npm test` → PASS; lint limpo.
- [ ] **Step 5:** Commit `feat(playground): summary report, endpoint catalog and curl export`.

### Task 4: Interface e integração na página da CleverBudget

**Files:**
- Create: `src/features/api-playground/ApiPlayground.jsx`
- Modify: `src/pages/CaseStudyPage.jsx` (no lugar do bloco `ApiSampleCard` quando `study.playground` for true; `lazy()` + `Suspense` com o `ApiSampleCard` como fallback)
- Modify: `src/config/caseStudyContent.js` (`cleverbudget.playground: true`)
- Modify: `src/contexts/LanguageContext.jsx` (chaves `playground.*`; troca o texto de `case.noScreens` por uma introdução ao playground)

**Interfaces:**
- Consumes: `createMockTransport`, `ENDPOINTS`, `buildCurl` (Tasks 1–3).
- Produces: `export default function ApiPlayground()` sem props.

Comportamento:
- Uma instância de transporte por montagem (`useRef`); "Resetar" chama `reset()` e limpa token, resposta e progresso dos passos.
- Selecionar endpoint preenche método, caminho (com `{id}` editável), campos de query e corpo de exemplo (JSON indentado em `<textarea>`).
- Login com 200 guarda o token; endpoints protegidos mostram `Authorization: Bearer <token truncado>` preenchido. Sem login, a requisição sai sem o header (para o visitante ver o 401).
- Resposta: badge de status colorido (2xx `accent-trace`, 4xx `accent-signal`), `statusText`, `durationMs`, headers relevantes (`Location`, `WWW-Authenticate`, `Allow`) e corpo em `<pre>` com `overflow-x-auto`; 204 mostra "sem corpo". Região com `aria-live="polite"`.
- Passos 1–3 no topo, marcados quando o passo devolve 2xx; clicar num passo seleciona o endpoint.
- "Copiar como curl" usa `navigator.clipboard.writeText` e mostra confirmação.
- Botão "Enviar" desabilitado enquanto aguarda a resposta; `Ctrl/⌘+Enter` no corpo envia.
- Selo no topo: "Simulação no navegador · contratos reais da API" + link "ver código".
- Até `md`: seletor de endpoint (`<select>`) no topo, requisição e resposta empilhadas; a partir de `md`: lista à esquerda.

- [ ] **Step 1:** Implementar o componente e a integração.
- [ ] **Step 2:** `npm run lint && npm test && npm run build` → verde; o build tem um chunk próprio do playground e as strings do mock (ex.: "Valor deve ser maior que zero.") não aparecem no `index-*.js`.
- [ ] **Step 3: Checagem no navegador** (dev server com proxy temporário de `/api`, apagado depois), em 1036×743 e 390×844:
  - fluxo completo: GET categories sem login → 401; login → 200; POST com corpo de exemplo → 201; GET transactions mostra o item; summary → 200 com o novo total; passos 1–3 marcados.
  - corpo com `"amount": 0` → 400 com "Valor deve ser maior que zero.".
  - "Resetar" → GET categories → 401.
  - trocar idioma com resposta na tela → rótulos em inglês, corpo idêntico.
  - 390px: `scrollWidth <= innerWidth` com uma resposta longa na tela.
  - teclado: Tab alcança lista/seletor, campos, Enviar e Copiar; `Ctrl+Enter` envia.
- [ ] **Step 4:** Commit `feat(playground): interactive API playground on the CleverBudget case study`.

### Task 5: Verificação final e preview

- [ ] **Step 1:** `npm run lint && npm test && npm run build` → tudo verde.
- [ ] **Step 2:** Revisão independente da branch inteira (ver executing-plans).
- [ ] **Step 3:** Confirmar com o Higor e fazer push de `feat/api-playground` para o preview da Vercel.
- [ ] **Step 4:** No preview: abrir `/projetos/cleverbudget`, rodar o fluxo login → criar → resumo e confirmar que `/projetos/telaviva` não baixa o chunk do playground (aba de rede).
- [ ] **Step 5:** Relatar ao Higor com o link do preview.
