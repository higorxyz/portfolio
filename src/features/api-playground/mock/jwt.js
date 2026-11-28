// Token com cara de JWT real (header.payload.assinatura em base64url).
// A assinatura são bytes aleatórios: o token só vale dentro desta simulação,
// que guarda os tokens emitidos e aceita apenas eles.

const TOKEN_MINUTES = 60;

const toBase64Url = (bytes) => {
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const encodeJson = (value) => toBase64Url(new TextEncoder().encode(JSON.stringify(value)));

/** @returns {{ token: string, expiresAt: string }} */
export const issueToken = (user, now) => {
  const expires = new Date(now.getTime() + TOKEN_MINUTES * 60 * 1000);
  const header = encodeJson({ alg: 'HS256', typ: 'JWT' });
  const payload = encodeJson({
    sub: user.id,
    email: user.email,
    given_name: user.firstName,
    iss: 'CleverBudget',
    aud: 'CleverBudgetUsers',
    exp: Math.floor(expires.getTime() / 1000)
  });
  const signature = toBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  return { token: `${header}.${payload}.${signature}`, expiresAt: expires.toISOString() };
};

/** Extrai o token de "Bearer <token>" (header lido sem diferenciar maiúsculas). */
export const bearerToken = (headers = {}) => {
  const key = Object.keys(headers).find((k) => k.toLowerCase() === 'authorization');
  const match = key ? /^Bearer\s+(.+)$/i.exec(String(headers[key]).trim()) : null;
  return match ? match[1] : null;
};
