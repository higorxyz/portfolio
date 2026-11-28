import { issueToken } from '../jwt.js';
import { json } from '../http.js';
import { bindDto, readBody } from '../binding.js';

const LOGIN_FIELDS = [
  ['email', 'System.String', ''],
  ['password', 'System.String', '']
];

// POST /api/v2/auth/login — AuthController.Login + AuthService.LoginAsync.
// Sucesso → AuthResponseDto; falha → 401 { message, errorCode }.
export const registerAuthRoutes = (router) => {
  router.defineRoute(
    'POST',
    '/api/v2/auth/login',
    ({ state, rawBody, path, now }) => {
      const body = readBody(rawBody, 'loginDto', path);
      if (!body.ok) return body.response;
      const bound = bindDto(body.value, rawBody, LOGIN_FIELDS, {
        param: 'loginDto',
        typeName: 'CleverBudget.Core.DTOs.LoginDto',
        path
      });
      if (!bound.ok) return bound.response;

      const email = bound.dto.email ?? '';
      const password = bound.dto.password ?? '';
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
