# Playground da CleverBudget API — design

Data: 2026-11-28 · Status: aguardando aprovação

## Intenção

A CleverBudget é o projeto de backend mais forte do portfólio, mas não tem
interface nem deploy público: quem não abre o código não vê nada. O
playground deixa o recrutador **usar** a API — fazer login, criar uma
transação, ver o resumo mudar, provocar um erro de validação — direto na
página do projeto. O objetivo é mostrar desenho de API (contratos, status,
validação, autenticação), não só listar tecnologias.

## Decidido pelo Higor

- **Sem custo agora** → respostas **simuladas no navegador** (opção A),
  fiéis aos contratos reais.
- Construído para que uma **API real** possa substituir a simulação depois
  (opção B), sem refazer a interface.

## Objetivos

- Endpoints reais da v2, com os mesmos caminhos, campos (camelCase), enums
  numéricos, códigos de status e mensagens de erro do código da CleverBudget.
- Estado durante a visita: o que o visitante cria aparece nas listagens e
  no resumo; botão para resetar.
- Rótulo honesto e visível: é uma simulação, com link para o código.
- Funciona bem no celular e por teclado; textos de interface em PT e EN.

## Não objetivos

- Chamar rede ou hospedar a API (fica para quando houver como pagar).
- Cobrir os 11 controllers. Export, backup, upload de foto, import CSV,
  insights e recorrentes ficam de fora.
- Persistir dados entre visitas.

## Anti-objetivos (falharia mesmo funcionando)

- Simulação que se passa por API real, ou que responde algo que o código
  real não responderia (campo inventado, status diferente, mensagem que não
  existe no validador).
- Playground que pese nas outras páginas: carregado só na página da
  CleverBudget.
- Uma tela tipo Postman que o recrutador não entende: precisa de um caminho
  guiado de 3 passos.

## Restrições

- Fonte da verdade dos contratos: repositório `higorxyz/CleverBudget`
  (branch `main`), em especial `CleverBudget.Core/DTOs/*`,
  `CleverBudget.Core/Enums/*`, `CleverBudget.Application/Validators/*`,
  `CleverBudget.Api/Controllers/{Auth,Categories,Transactions,Reports}Controller.cs`
  e `CleverBudget.Api/Program.cs` (formato do `ValidationProblemDetails`).
- Sem servidor (`JwtBearer` sem token → 401 sem corpo, como o ASP.NET faz).
- Mensagens de erro ficam em **português** mesmo com o site em inglês — é o
  que a API real devolve. A interface em volta troca de idioma.
- Mesma stack do portfólio (React 19, Tailwind 4, tokens do tema); testes
  das regras com `node --test`, sem dependência nova.

## Abordagens consideradas

| | Como | Troca |
|---|---|---|
| **A (escolhida)** | Simulação no navegador com os contratos reais, atrás de uma interface de transporte trocável | Grátis, instantâneo, nunca cai; não prova que a API roda. |
| B | API real em plano gratuito (Render + SQLite) | Prova mais forte, mas 30–60 s para acordar e mudanças no repo da CleverBudget. Fica como evolução. |
| C | API real paga (Railway ~US$5/mês) | Melhor experiência real; descartada por custo agora. |

## Design

### Onde fica

Na página `/projetos/cleverbudget`, no lugar do card estático de
requisição/resposta (seção que hoje mostra `ApiSampleCard`). A capa
compacta na home continua como está. O componente é carregado com
`lazy()` só nessa página.

### Endpoints simulados (v2)

| Método e rota | Auth | Comportamento |
|---|---|---|
| `POST /api/v2/auth/login` | não | `LoginDto` → 200 `AuthResponseDto`; credencial errada → 401 com a mensagem do `AuthController` |
| `GET /api/v2/categories` | sim | categorias do usuário demo (`CategoryDto`) |
| `GET /api/v2/transactions` | sim | filtros `page`, `pageSize`, `type`, `categoryId`, `q`, `sortBy`, `sortOrder` com o mesmo resultado paginado do controller |
| `POST /api/v2/transactions` | sim | regras do `CreateTransactionDtoValidator` (mesmas mensagens) → 400 `ValidationProblemDetails`; categoria inexistente → 400 com a mensagem do controller; sucesso → 201 `TransactionResponseDto` + header `Location` |
| `DELETE /api/v2/transactions/{id}` | sim | 204; inexistente → 404 com a mensagem do controller |
| `GET /api/v2/reports/summary` | sim | `ReportDto` de resumo calculado a partir do estado atual (filtros de data do controller) |

Rota ou método não listado → 404/405 como o ASP.NET responderia.
Token: o login devolve um JWT de aparência real (header.payload.assinatura
em base64url com `sub`, `email`, `exp`), gerado localmente; qualquer token
emitido nesta visita é aceito, outro valor → 401.

### Conta demo e dados iniciais

- Usuário demo com e-mail e senha visíveis no próprio playground
  (pré-preenchidos no corpo do login).
- Categorias e ~8 transações do mês corrente e do anterior, com valores
  plausíveis, para o resumo ter números desde o início.
- "Resetar dados" volta ao estado inicial e descarta o token.

### Interface

```
[ SIMULAÇÃO · contratos reais da API · ver código ]        [Resetar]

Passos: (1) Login  →  (2) Criar transação  →  (3) Ver resumo

┌ Endpoints ───────┐ ┌ Requisição ───────────────────────────────┐
│ AUTH             │ │ POST /api/v2/transactions                 │
│  POST login      │ │ Authorization: Bearer eyJ… (auto)         │
│ CATEGORIAS       │ │ [ corpo JSON editável ]                   │
│  GET  categories │ │ [Enviar]  [Copiar como curl]              │
│ TRANSAÇÕES ...   │ ├ Resposta ─────────────────────────────────┤
│ RELATÓRIOS ...   │ │ 201 Created · 182 ms                      │
└──────────────────┘ │ { "id": 9, "amount": 120.5, ... }         │
                     └───────────────────────────────────────────┘
```

- Selecionar um endpoint preenche um exemplo de requisição válido (e os
  parâmetros de query como campos). O corpo é editável; JSON inválido →
  400 como o ASP.NET (erro de desserialização), sem quebrar a página.
- Os passos guiados destacam o próximo endpoint; quem quiser explora livre.
- Resposta: status colorido por classe (2xx/4xx), tempo simulado
  (120–300 ms), JSON indentado, `aria-live` para leitores de tela.
- "Copiar como curl" monta o comando com a URL base ilustrativa
  `https://api.cleverbudget.example` (deixa claro que não há host público).
- No celular: lista de endpoints vira um seletor no topo; requisição e
  resposta empilhadas.

### Arquitetura do código

```
src/features/api-playground/
  transport.js        createMockTransport(), (futuro) createHttpTransport(baseUrl)
  mock/router.js      casa método + rota → handler; 404/405
  mock/state.js       estado inicial (seed) e reset
  mock/handlers/*.js  auth, categories, transactions, reports
  mock/validation.js  regras portadas do CreateTransactionDtoValidator
  mock/jwt.js         token de aparência real, verificação local
  endpoints.js        catálogo exibido na UI (rótulos, exemplos, passos)
  ApiPlayground.jsx   interface
```

- Contrato do transporte (o ponto de troca para a opção B):
  `send({ method, path, query, headers, body }) → Promise<{ status, statusText, headers, body, durationMs }>`.
- Tudo em `mock/` é JS puro, sem React, testável com `node --test`.

### Testes (node --test)

- login certo → 200 com os 5 campos do `AuthResponseDto`; errado → 401.
- rota protegida sem token ou com token estranho → 401 sem corpo.
- cada regra do validador de transação → 400 com a mensagem exata, e o
  formato `ValidationProblemDetails` (`title`, `status`, `errors.{Campo}`).
- categoria inexistente → 400 com a mensagem do controller.
- criar → 201 + `Location`; aparece no GET; DELETE → 204; DELETE de novo → 404.
- paginação e filtros do GET de transações.
- resumo recalcula receitas, despesas e saldo após criar/remover.
- reset volta ao seed.

## Decisões minhas (podem ser corrigidas)

- Recorte de 6 endpoints que formam a história login → criar → resumo.
- Mensagens de erro em português nos dois idiomas (fidelidade à API).
- URL base ilustrativa no curl em vez de nenhuma.
- Playground no lugar do card estático, só na página da CleverBudget.

## Fica para quem constrói

- Números e nomes exatos do seed, desde que plausíveis.
- Detalhes visuais dentro do sistema do site (tokens, mono, numeração).
- Formato exato do resultado paginado e do `ReportDto`: ler do código-fonte
  indicado em Restrições antes de implementar.
