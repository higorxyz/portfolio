// Utilitários HTTP compartilhados pelos handlers simulados.

export const STATUS_TEXT = {
  200: 'OK',
  201: 'Created',
  204: 'No Content',
  400: 'Bad Request',
  401: 'Unauthorized',
  404: 'Not Found',
  405: 'Method Not Allowed'
};

/** Texto cru do corpo → { ok: true, value } | { ok: false }. Vazio vira null. */
export const parseJsonBody = (text) => {
  if (text === undefined || text === null || String(text).trim() === '') {
    return { ok: true, value: null };
  }
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false };
  }
};

/**
 * Lê um campo sem diferenciar maiúsculas, como o System.Text.Json do
 * ASP.NET com PropertyNameCaseInsensitive (padrão das APIs web).
 */
export const field = (obj, name) => {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return undefined;
  const key = Object.keys(obj).find((k) => k.toLowerCase() === name.toLowerCase());
  return key === undefined ? undefined : obj[key];
};

/**
 * 400 no formato do InvalidModelStateResponseFactory configurado em
 * CleverBudget.Api/Program.cs (ValidationProblemDetails).
 */
export const problem = (errors, path) => ({
  status: 400,
  headers: { 'Content-Type': 'application/problem+json' },
  body: {
    title: 'Erro de validação',
    status: 400,
    detail: 'Um ou mais campos estão inválidos.',
    instance: path,
    errors
  }
});

export const INVALID_JSON = (path) =>
  problem({ $: ['O corpo da requisição contém JSON inválido.'] }, path);

export const json = (status, body, headers = {}) => ({
  status,
  body,
  headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers }
});
