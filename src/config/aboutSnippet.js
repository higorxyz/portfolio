// Trecho de código real mostrado no Sobre, no lugar de um objeto fictício.
// Copiado de higorxyz/AlertaSP (src/AlertaSP.Security/Taint/SecurityPolicy.cs):
// é a matriz que decide o que pode chegar à IA. Se o arquivo mudar no
// repositório, atualizar aqui também.

export const ABOUT_SNIPPET = {
  repo: 'higorxyz/AlertaSP',
  path: 'src/AlertaSP.Security/Taint/SecurityPolicy.cs',
  slug: 'alertasp',
  code: `/// CPF, e-mail, endereço e coordenadas: em claro só no uso interno autorizado e com finalidade;
/// uso interno sem justificativa é bloqueado; destinos externos recebem a versão mascarada.
private static PolicyDecision EvaluatePersonal(SinkType sink, DataFlowContext context) => sink switch
{
    SinkType.InternalHttpResponse => IsAuthorizedWithPurpose(context) ? PolicyDecision.Allow : PolicyDecision.Block,
    SinkType.Database => PolicyDecision.Allow, // gravado cifrado pela camada de infraestrutura
    SinkType.Log or SinkType.PublicHttpResponse or SinkType.ExternalAiService
        or SinkType.Report or SinkType.Export => PolicyDecision.AllowSanitized,
    _ => PolicyDecision.Block
};`
};

const PATTERNS = [
  { type: 'comment', regex: /\/\/.*$/ },
  { type: 'decision', regex: /\bPolicyDecision\.\w+/ },
  { type: 'sink', regex: /\bSinkType\.\w+/ },
  { type: 'keyword', regex: /\b(?:private|static|switch|or)\b/ }
];

/**
 * Realce mínimo para C#, linha a linha: devolve pedaços { type, text } que,
 * juntos, refazem a linha original. O primeiro padrão que casar mais cedo vence.
 */
export const tokenizeCSharp = (line) => {
  const tokens = [];
  let rest = line;
  while (rest.length) {
    let best = null;
    for (const { type, regex } of PATTERNS) {
      const match = rest.match(regex);
      if (match && (best === null || match.index < best.index)) {
        best = { type, index: match.index, text: match[0] };
      }
    }
    if (!best) {
      tokens.push({ type: 'plain', text: rest });
      break;
    }
    if (best.index > 0) tokens.push({ type: 'plain', text: rest.slice(0, best.index) });
    tokens.push({ type: best.type, text: best.text });
    rest = rest.slice(best.index + best.text.length);
  }
  return tokens;
};
