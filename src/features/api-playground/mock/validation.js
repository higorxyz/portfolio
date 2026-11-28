import { field } from './http.js';

// Desserialização + CreateTransactionDtoValidator
// (CleverBudget.Application/Validators/CreateTransactionDtoValidator.cs).

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Converte o JSON no CreateTransactionDto como o System.Text.Json faria:
 * campo ausente vira o valor padrão do C# (0, string vazia, DateTime.MinValue),
 * tipo incompatível (ex.: "abc" num decimal) é erro de desserialização.
 * @returns {{ ok: true, dto } | { ok: false }}
 */
export const readCreateTransaction = (value) => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return { ok: false };

  const amount = field(value, 'amount');
  const type = field(value, 'type');
  const description = field(value, 'description');
  const categoryId = field(value, 'categoryId');
  const date = field(value, 'date');

  const isNumber = (v) => typeof v === 'number' && Number.isFinite(v);
  const isInteger = (v) => Number.isInteger(v);

  if (amount !== undefined && !isNumber(amount)) return { ok: false };
  if (type !== undefined && !isInteger(type)) return { ok: false };
  if (categoryId !== undefined && !isInteger(categoryId)) return { ok: false };
  if (description !== undefined && description !== null && typeof description !== 'string') return { ok: false };
  if (date !== undefined && (typeof date !== 'string' || Number.isNaN(Date.parse(date)))) return { ok: false };

  return {
    ok: true,
    dto: {
      amount: amount ?? 0,
      type: type ?? 0,
      description: description === undefined ? '' : description,
      categoryId: categoryId ?? 0,
      date: date === undefined ? null : new Date(date)
    }
  };
};

/**
 * Regras e mensagens do validador, acumulando todas as que falharem
 * (cascade padrão do FluentValidation). Vazio = válido.
 * @returns {Record<string, string[]>}
 */
export const validateCreateTransaction = (dto, now) => {
  const errors = {};
  const add = (key, message) => {
    (errors[key] ||= []).push(message);
  };

  if (!(dto.amount > 0)) add('Amount', 'Valor deve ser maior que zero.');
  if (!(dto.amount <= 1000000)) add('Amount', 'Valor não pode ser maior que 1.000.000.');

  if (dto.type !== 1 && dto.type !== 2) add('Type', 'Tipo de transação inválido.');

  const { description } = dto;
  if (description === null || description.trim() === '') add('Description', 'Descrição é obrigatória.');
  if (description !== null && description.length < 3) add('Description', 'Descrição deve ter pelo menos 3 caracteres.');
  if (description !== null && description.length > 500) add('Description', 'Descrição não pode ter mais de 500 caracteres.');

  if (!(dto.categoryId > 0)) add('CategoryId', 'Categoria é obrigatória.');

  if (dto.date === null) add('Date', 'Data é obrigatória.');
  else if (dto.date.getTime() > now.getTime() + DAY_MS) add('Date', 'Data não pode ser no futuro.');

  return errors;
};
