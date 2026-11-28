// Exemplo de requisição/resposta da CleverBudget API (POST /api/v2/auth/login).
// Formato real do AuthResponseDto (CleverBudget.Core/DTOs); valores
// ilustrativos — o token é truncado e não é um segredo de verdade.
const REQUEST = `POST /api/v2/auth/login
Content-Type: application/json

{
  "email": "ana@exemplo.com",
  "password": "••••••••"
}`;

const RESPONSE = `200 OK

{
  "token": "eyJhbGciOiJIUzI1NiIs…",
  "email": "ana@exemplo.com",
  "firstName": "Ana",
  "lastName": "Souza",
  "expiresAt": "2025-11-10T23:52:12Z"
}`;

// Versão curta para a capa do card na home (área 16:10).
const RESPONSE_COMPACT = `200 OK
{
  "token": "eyJhbGciOiJIUzI1NiIs…",
  "expiresAt": "2025-11-10T23:52:12Z"
}`;

const Pane = ({ label, children, compact }) => (
  <div className="min-w-0">
    <p className={`font-mono text-[10px] sm:text-[11px] uppercase tracking-wide text-accent-signal-text px-4 ${compact ? 'pt-2' : 'pt-3'}`}>
      {label}
    </p>
    <pre
      className={`font-mono text-text-secondary whitespace-pre overflow-x-auto px-4 ${compact ? 'pb-2.5 pt-1' : 'pb-4 pt-2'} ${
        compact ? 'text-[10px] sm:text-[11px] leading-relaxed' : 'text-xs sm:text-sm leading-relaxed'
      }`}
    >
      {children}
    </pre>
  </div>
);

/**
 * Card estilo terminal no lugar de capturas (a API não tem interface).
 * `compact` é a versão usada como capa do card na home.
 */
export const ApiSampleCard = ({ compact = false }) => (
  <figure className="border border-line rounded-lg bg-bg-surface overflow-hidden" aria-label="CleverBudget API — POST /api/v2/auth/login">
    <div className="flex items-center gap-2 px-4 py-2.5 border-b border-line font-mono text-xs text-text-secondary">
      <span className="w-2 h-2 rounded-full bg-accent-trace" aria-hidden="true" />
      <span>cleverbudget / api v2</span>
    </div>
    <div className={`grid ${compact ? 'grid-cols-1' : 'md:grid-cols-2 md:divide-x'} divide-line`}>
      <Pane label="Request" compact={compact}>
        {compact ? REQUEST.split('\n')[0] : REQUEST}
      </Pane>
      <Pane label="Response" compact={compact}>
        {compact ? RESPONSE_COMPACT : RESPONSE}
      </Pane>
    </div>
  </figure>
);
