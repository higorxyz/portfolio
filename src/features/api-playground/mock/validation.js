// CreateTransactionDtoValidator
// (CleverBudget.Application/Validators/CreateTransactionDtoValidator.cs).
// A conversão do JSON para o DTO fica em binding.js (bindDto).

const DAY_MS = 24 * 60 * 60 * 1000;

/** Propriedades do CreateTransactionDto: [nome, tipo .NET, valor padrão do C#]. */
export const CREATE_TRANSACTION_FIELDS = [
  ['amount', 'System.Decimal', 0],
  ['type', 'CleverBudget.Core.Enums.TransactionType', 0],
  ['description', 'System.String', ''],
  ['categoryId', 'System.Int32', 0],
  ['date', 'System.DateTime', null] // null = DateTime.MinValue (não informado)
];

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
