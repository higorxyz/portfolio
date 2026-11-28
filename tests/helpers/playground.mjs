import { createMockTransport } from '../../src/features/api-playground/transport.js';

export const NOW = new Date('2026-11-15T12:00:00Z');
export const DEMO = { email: 'demo@cleverbudget.dev', password: 'Demo@123' };

export const makeApi = () => createMockTransport({ now: () => NOW, latency: [0, 0] });

export const login = async (api) => {
  const res = await api.send({ method: 'POST', path: '/api/v2/auth/login', body: JSON.stringify(DEMO) });
  return res.body.token;
};

/** Cliente já autenticado: call(method, path, body?) */
export const authedApi = async () => {
  const api = makeApi();
  const token = await login(api);
  const call = (method, path, body) =>
    api.send({
      method,
      path,
      headers: { Authorization: `Bearer ${token}` },
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body)
    });
  return { api, token, call };
};
