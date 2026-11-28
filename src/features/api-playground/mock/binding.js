import { problem } from './http.js';

// Como o ASP.NET Core transforma corpo JSON e query string nos parâmetros
// da action, e o que responde quando não consegue:
//
// - Corpo: System.Text.Json com JsonSerializerDefaults.Web (Program.cs não
//   chama AddJsonOptions) — chaves sem diferenciar maiúsculas, números aceitos
//   como string, datas só em ISO 8601. Falha → ModelState com a chave do
//   caminho JSON ("$.amount", "$" ou "") e a mensagem do serializador, mais
//   "<parâmetro>: The <parâmetro> field is required." (Nullable habilitado).
// - Query: model binding tipado da action. Valor não conversível →
//   "The value 'x' is not valid." (enum: "The value 'x' is invalid.").
//
// As mensagens ficam em inglês porque é o que o framework devolve.

// ---------- posição no texto (LineNumber / BytePositionInLine) ----------

const utf8Length = (text) => new TextEncoder().encode(text).length;

const positionAt = (text, index) => {
  const before = text.slice(0, index);
  const lineStart = before.lastIndexOf('\n') + 1;
  return { line: (before.match(/\n/g) || []).length, byte: utf8Length(before.slice(lineStart)) };
};

const suffix = (path, { line, byte }) => ` Path: ${path} | LineNumber: ${line} | BytePositionInLine: ${byte}.`;

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Índice logo depois do valor de "key" no texto (onde o leitor estava ao falhar).
const valueEndIndex = (text, key) => {
  const match = new RegExp(`"${escapeRegExp(key)}"\\s*:\\s*("(?:[^"\\\\]|\\\\.)*"|[^,}\\]\\s]+)`).exec(text);
  return match ? match.index + match[0].length : text.length;
};

// ---------- corpo ----------

const requiredParam = (param) => ({ [param]: [`The ${param} field is required.`] });

const syntaxMessage = (text, error) => {
  const at = /position (\d+)/.exec(error.message);
  if (!at) {
    return (
      'Expected depth to be zero at the end of the JSON payload. There is an open JSON object or array that should be closed.' +
      suffix('$', positionAt(text, text.length))
    );
  }
  const index = Number(at[1]);
  return `'${text[index] ?? ''}' is an invalid start of a value.${suffix('$', positionAt(text, index))}`;
};

/**
 * Lê o corpo cru como [FromBody] faria.
 * @returns {{ ok: true, value } | { ok: false, response }}
 */
export const readBody = (text, param, path) => {
  if (text === undefined || text === null || String(text).trim() === '') {
    return {
      ok: false,
      response: problem({ '': ['A non-empty request body is required.'], ...requiredParam(param) }, path)
    };
  }
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    return { ok: false, response: problem({ $: [syntaxMessage(text, error)], ...requiredParam(param) }, path) };
  }
};

const INT32 = [-2147483648, 2147483647];
const NUMBER_STRING = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,7})?)?(?:Z|[+-]\d{2}:\d{2})?)?$/;

// Conversores: devolvem { ok, value }.
export const CONVERTERS = {
  'System.Decimal': (v) => {
    if (typeof v === 'number' && Number.isFinite(v)) return { ok: true, value: v };
    if (typeof v === 'string' && NUMBER_STRING.test(v)) return { ok: true, value: Number(v) };
    return { ok: false };
  },
  'System.Int32': (v) => {
    const n = typeof v === 'string' && /^-?\d+$/.test(v) ? Number(v) : v;
    return Number.isInteger(n) && n >= INT32[0] && n <= INT32[1] ? { ok: true, value: n } : { ok: false };
  },
  'CleverBudget.Core.Enums.TransactionType': (v) =>
    Number.isInteger(v) && v >= INT32[0] && v <= INT32[1] ? { ok: true, value: v } : { ok: false },
  'System.String': (v) => (v === null || typeof v === 'string' ? { ok: true, value: v } : { ok: false }),
  'System.DateTime': (v) => {
    if (typeof v !== 'string') return { ok: false };
    const m = ISO_DATE.exec(v);
    if (!m) return { ok: false };
    const date = new Date(v.length === 10 ? `${v}T00:00:00Z` : v);
    return Number.isNaN(date.getTime()) ? { ok: false } : { ok: true, value: date };
  }
};

/**
 * Converte um objeto JSON num DTO. `fields` = [[nomeDaPropriedade, tipo, padrão]].
 * Percorre as chaves na ordem do JSON (o serializador para no primeiro erro).
 * @returns {{ ok: true, dto } | { ok: false, response }}
 */
export const bindDto = (value, text, fields, { param, typeName, path }) => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    const message = `The JSON value could not be converted to ${typeName}.${suffix('$', positionAt(text, text.length))}`;
    return { ok: false, response: problem({ $: [message], ...requiredParam(param) }, path) };
  }

  const dto = Object.fromEntries(fields.map(([name, , fallback]) => [name, fallback]));
  for (const key of Object.keys(value)) {
    const spec = fields.find(([name]) => name.toLowerCase() === key.toLowerCase());
    if (!spec) continue; // propriedade desconhecida é ignorada
    const [name, type] = spec;
    const converted = CONVERTERS[type](value[key]);
    if (!converted.ok) {
      const jsonPath = `$.${key}`;
      const message = `The JSON value could not be converted to ${type}.${suffix(jsonPath, positionAt(text, valueEndIndex(text, key)))}`;
      return { ok: false, response: problem({ [jsonPath]: [message], ...requiredParam(param) }, path) };
    }
    dto[name] = converted.value;
  }
  return { ok: true, dto };
};

// ---------- query string ----------

const TRANSACTION_TYPES = { income: 1, expense: 2 };

const QUERY_BINDERS = {
  int: (raw) => (/^\s*-?\d+\s*$/.test(raw) && Math.abs(Number(raw)) <= INT32[1] ? Number(raw) : undefined),
  TransactionType: (raw) => {
    const byName = TRANSACTION_TYPES[raw.trim().toLowerCase()];
    if (byName) return byName;
    return /^\s*\d+\s*$/.test(raw) && [1, 2].includes(Number(raw)) ? Number(raw) : undefined;
  },
  DateTime: (raw) => {
    if (!/^\s*\d{4}-/.test(raw) && !/^\s*\d{1,2}\/\d{1,2}\/\d{4}/.test(raw)) return undefined;
    const date = new Date(raw);
    return Number.isNaN(date.getTime()) || date.getUTCFullYear() > 9999 ? undefined : date;
  }
};

/**
 * Faz o binding dos parâmetros tipados da action. Valor vazio ou ausente →
 * undefined (a action usa o padrão). Erros se acumulam, como no ModelState.
 * @param {Record<string, 'int'|'TransactionType'|'DateTime'>} spec
 * @returns {{ ok: true, values } | { ok: false, response }}
 */
export const bindQuery = (query, spec, path) => {
  const values = {};
  const errors = {};
  for (const [name, type] of Object.entries(spec)) {
    const raw = query[name];
    if (raw === undefined || raw === null || String(raw) === '') continue;
    const bound = QUERY_BINDERS[type](String(raw));
    if (bound === undefined) {
      errors[name] = [type === 'TransactionType' ? `The value '${raw}' is invalid.` : `The value '${raw}' is not valid.`];
    } else {
      values[name] = bound;
    }
  }
  return Object.keys(errors).length ? { ok: false, response: problem(errors, path) } : { ok: true, values };
};
