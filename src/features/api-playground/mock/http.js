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

export const json = (status, body, headers = {}) => ({
  status,
  body,
  headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers }
});
