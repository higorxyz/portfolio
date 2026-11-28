# Estudo de caso do AlertaSP (IA com segurança) — design curto

Data: 2026-11-28 · Status: aguardando aprovação

## Intenção

Mostrar IA aplicada que o Higor construiu de verdade: o AlertaSP integra um
LLM para explicar incidentes de segurança ao cidadão, sem deixar dados
pessoais chegarem à IA externa. Entra como estudo de caso no mesmo formato
dos outros e passa a ser destaque na home.

## Decidido pelo Higor

- Opção A do item 3 (estudo de caso), não o chat por enquanto.
- AlertaSP **substitui o EcoTrack nos destaques**. A página do EcoTrack
  continua existindo (link não quebra) e o repositório volta para a grade.
- Autoria: os repositórios do AlertaSP, EcoTrack e Ford Vision foram feitos
  inteiros por ele; os demais integrantes entregaram em outros repositórios.

## Design

- Novo estudo de caso `alertasp` em `caseStudies.js` / `caseStudyContent.js`,
  com o mesmo esquema dos outros, mais um campo opcional `video` (link do
  YouTube do painel: `https://youtu.be/afiyWpdN1nY`) mostrado como botão
  "Ver vídeo" ao lado de "Ver código". Sem `demo` (não há deploy público).
- Contexto: "Projeto em grupo · FIAP Global Solution · 2026 — repositório
  feito por mim". Mesma correção no EcoTrack e no Ford Vision.
- Capturas: as evidências do próprio repositório (`docs/evidence`) — painel
  do Risco Cidadão e tabela de incidentes com as traduções do LLM —
  convertidas para JPEG em `public/projects/alertasp/`. Capa = painel;
  `og.jpg` 1200×630 recortado do painel.
- Conteúdo (do README e do código):
  - Problema: alerta de alagamento no trajeto diário exige guardar CPF,
    endereço e localização; o sistema precisa usar esses dados sem vazá-los,
    nem para logs, nem para a IA.
  - Decisões: (1) o LLM só redige — a decisão de bloquear/mascarar é da
    política; (2) o prompt passa pelo rastreador com destino "IA externa" e
    não sai se contiver PII; (3) resposta tratada como não confiável,
    validada, com retentativa e texto de reserva marcado como `Fallback`;
    (4) taint analysis: o dado nasce contaminado (`[Sensitive]` ou detecção)
    e viaja em `Tainted<T>` até a política decidir; auditoria sem o valor.
  - Arquitetura: Api → Application (alertas por proximidade, 500 m) →
    Security (PII, Taint, auditoria, LLM, Risco Cidadão) → Infrastructure
    (EF Core + SQLite, campos cifrados) e o provedor de LLM (Groq, API
    compatível com Chat Completions).
  - O Risco Cidadão aparece como **fórmula** (`100 × (1 − e^(−exposição/K))`),
    nunca como IA.
  - Aprendizados: rascunho (`draft: true`) para revisão do Higor.
- Destaques na home: `featured: false` no EcoTrack; AlertaSP primeiro na
  ordem. `CURATED_REPOS` passa a excluir da grade só os projetos em
  destaque (o AlertaSP sai da grade; o ecoTrack volta).
- "Próximo projeto" percorre os 5 estudos de caso.
- `vercel.json` (lista de slugs), `sitemap.xml` e os testes de dados/rewrite
  atualizados com o novo slug.

## Decisões minhas (podem ser corrigidas)

- AlertaSP como **primeiro** destaque (mais recente e o único com IA).
- Chips: `.NET 9`, `ASP.NET Core`, `EF Core`, `LLM (Groq)`, `xUnit`.
- Vídeo como link externo, não embutido (evita carregar o player do
  YouTube na página).

## Fora do escopo

- Chat "Pergunte sobre o Higor" (opção B, próximo passo).
- Deploy do AlertaSP.
