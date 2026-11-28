import { issueToken } from '../jwt.js';
import { INVALID_JSON, field, json } from '../http.js';

// POST /api/v2/auth/login — AuthController.Login + AuthService.LoginAsync.
// Sucesso → AuthResponseDto; falha → 401 { message, errorCode }.
export const registerAuthRoutes = (router) => {
  router.defineRoute(
    'POST',
    '/api/v2/auth/login',
    ({ state, body, path, now }) => {
      if (!body.ok) return INVALID_JSON(path);

      const email = String(field(body.value, 'email') ?? '');
      const password = String(field(body.value, 'password') ?? '');
      const { user } = state;

      if (email.toLowerCase() !== user.email || password !== user.password) {
        return json(401, {
          message: 'E-mail ou senha incorretos. Verifique seus dados e tente novamente.',
          errorCode: 'INVALID_CREDENTIALS'
        });
      }

      const { token, expiresAt } = issueToken(user, now);
      state.issuedTokens.add(token);
      return json(200, {
        token,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        expiresAt
      });
    },
    { auth: false }
  );
};
