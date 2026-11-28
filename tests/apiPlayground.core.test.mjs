import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMockTransport } from '../src/features/api-playground/transport.js';

const NOW = new Date('2026-11-15T12:00:00Z');
export const DEMO = { email: 'demo@cleverbudget.dev', password: 'Demo@123' };

export const makeApi = () => createMockTransport({ now: () => NOW, latency: [0, 0] });

export const login = async (api) => {
  const res = await api.send({
    method: 'POST',
    path: '/api/v2/auth/login',
    body: JSON.stringify(DEMO)
  });
  return res.body.token;
};

const base64UrlDecode = (part) => JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));

test('login com a conta demo → 200 com token, email, firstName, lastName, expiresAt', async () => {
  const res = await makeApi().send({ method: 'POST', path: '/api/v2/auth/login', body: JSON.stringify(DEMO) });
  assert.equal(res.status, 200);
  assert.equal(res.statusText, 'OK');
  assert.deepEqual(Object.keys(res.body).sort(), ['email', 'expiresAt', 'firstName', 'lastName', 'token']);
  assert.equal(res.body.email, DEMO.email);
  assert.equal(res.body.firstName, 'Ana');
  assert.equal(res.body.lastName, 'Souza');
  assert.equal(res.body.expiresAt, new Date(NOW.getTime() + 60 * 60 * 1000).toISOString());
});

test('login errado → 401 com mensagem e errorCode do AuthService', async () => {
  const res = await makeApi().send({
    method: 'POST',
    path: '/api/v2/auth/login',
    body: JSON.stringify({ email: DEMO.email, password: 'errada' })
  });
  assert.equal(res.status, 401);
  assert.deepEqual(res.body, {
    message: 'E-mail ou senha incorretos. Verifique seus dados e tente novamente.',
    errorCode: 'INVALID_CREDENTIALS'
  });
});

test('chaves do corpo do login sem diferenciar maiúsculas', async () => {
  const res = await makeApi().send({
    method: 'POST',
    path: '/api/v2/auth/login',
    body: JSON.stringify({ Email: DEMO.email, PASSWORD: DEMO.password })
  });
  assert.equal(res.status, 200);
});

test('GET categories sem token → 401 sem corpo e WWW-Authenticate: Bearer; token estranho → 401', async () => {
  const api = makeApi();
  const noToken = await api.send({ method: 'GET', path: '/api/v2/categories' });
  assert.equal(noToken.status, 401);
  assert.equal(noToken.body, null);
  assert.equal(noToken.headers['WWW-Authenticate'], 'Bearer');
  const bogus = await api.send({ method: 'GET', path: '/api/v2/categories', headers: { Authorization: 'Bearer abc' } });
  assert.equal(bogus.status, 401);
});

test('rota desconhecida → 404; método errado em rota conhecida → 405 com Allow', async () => {
  const api = makeApi();
  const missing = await api.send({ method: 'GET', path: '/api/v2/nada' });
  assert.equal(missing.status, 404);
  assert.equal(missing.body, null);
  const wrongMethod = await api.send({ method: 'PUT', path: '/api/v2/auth/login' });
  assert.equal(wrongMethod.status, 405);
  assert.equal(wrongMethod.headers.Allow, 'POST');
});

test('token tem 3 partes base64url e payload com o e-mail da conta demo', async () => {
  const token = await login(makeApi());
  const parts = token.split('.');
  assert.equal(parts.length, 3);
  for (const part of parts) assert.match(part, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(base64UrlDecode(parts[0]), { alg: 'HS256', typ: 'JWT' });
  const payload = base64UrlDecode(parts[1]);
  assert.equal(payload.email, DEMO.email);
  assert.equal(payload.iss, 'CleverBudget');
  assert.equal(payload.exp, Math.floor(NOW.getTime() / 1000) + 3600);
});

test('reset() invalida o token: chamada protegida depois do reset → 401', async () => {
  const api = makeApi();
  const token = await login(api);
  const before = await api.send({ method: 'GET', path: '/api/v2/categories', headers: { Authorization: `Bearer ${token}` } });
  assert.notEqual(before.status, 401);
  api.reset();
  const after = await api.send({ method: 'GET', path: '/api/v2/categories', headers: { Authorization: `Bearer ${token}` } });
  assert.equal(after.status, 401);
});
