import { bearerToken } from './jwt.js';
import { parseJsonBody } from './http.js';

// Casa método + caminho com as rotas registradas, como o roteamento do
// ASP.NET: caminho desconhecido → 404, método não suportado → 405 + Allow,
// rota [Authorize] sem token válido → 401 com WWW-Authenticate: Bearer.

const toRegex = (pattern) =>
  new RegExp(`^${pattern.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{(\w+)\\?\}/g, '(?<$1>[^/]+)')}/?$`, 'i');

export const createRouter = () => {
  const routes = [];

  /**
   * @param {string} method
   * @param {string} pattern   ex.: '/api/v2/transactions/{id}'
   * @param {(ctx: { state, params, query, body, path, now }) => { status, body?, headers? }} handler
   *        `body` é o resultado de parseJsonBody: { ok, value }.
   * @param {{ auth?: boolean }} options
   */
  const defineRoute = (method, pattern, handler, { auth = true } = {}) => {
    routes.push({ method: method.toUpperCase(), regex: toRegex(pattern), handler, auth });
  };

  const handle = (request, { state, now }) => {
    const [rawPath, rawQuery = ''] = request.path.split('?');
    const method = request.method.toUpperCase();
    const matches = routes
      .map((route) => ({ route, match: route.regex.exec(rawPath) }))
      .filter(({ match }) => match);

    if (matches.length === 0) return { status: 404, body: null, headers: {} };

    const found = matches.find(({ route }) => route.method === method);
    if (!found) {
      const allow = [...new Set(matches.map(({ route }) => route.method))].join(', ');
      return { status: 405, body: null, headers: { Allow: allow } };
    }

    if (found.route.auth) {
      const token = bearerToken(request.headers);
      if (!token || !state.issuedTokens.has(token)) {
        return { status: 401, body: null, headers: { 'WWW-Authenticate': 'Bearer' } };
      }
    }

    const query = { ...Object.fromEntries(new URLSearchParams(rawQuery)), ...(request.query || {}) };
    const params = { ...(found.match.groups || {}) };

    return found.route.handler({
      state,
      params,
      query,
      body: parseJsonBody(request.body),
      path: rawPath,
      now
    });
  };

  return { defineRoute, handle };
};
