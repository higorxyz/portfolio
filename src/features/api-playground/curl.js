// "Copiar como curl". A URL base é ilustrativa (domínio .example): a API não
// tem host público, e o comando serve para mostrar a requisição completa.

export const ILLUSTRATIVE_BASE_URL = 'https://api.cleverbudget.example';

const shellQuote = (value) => `'${String(value).replace(/'/g, "'\\''")}'`;

export const buildCurl = (request, baseUrl = ILLUSTRATIVE_BASE_URL) => {
  const params = new URLSearchParams(
    Object.entries(request.query || {}).filter(([, value]) => value !== undefined && value !== '')
  ).toString();
  const url = `${baseUrl}${request.path}${params ? `?${params}` : ''}`;

  const parts = [`curl -X ${request.method.toUpperCase()} ${shellQuote(url)}`];
  for (const [name, value] of Object.entries(request.headers || {})) {
    parts.push(`-H ${shellQuote(`${name}: ${value}`)}`);
  }
  if (request.body) parts.push(`-d ${shellQuote(request.body)}`);

  return parts.join(' \\\n  ');
};
