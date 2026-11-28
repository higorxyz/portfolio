import { INVALID_JSON, json, problem } from '../http.js';
import { paginate } from '../paging.js';
import { readCreateTransaction, validateCreateTransaction } from '../validation.js';

// TransactionsController (GetAll, Create, Delete) com TransactionResponseDto.

const BASE = '/api/v2/transactions';

export const toTransactionResponse = (transaction, categories) => {
  const category = categories.find((c) => c.id === transaction.categoryId);
  return {
    id: transaction.id,
    amount: transaction.amount,
    type: transaction.type,
    description: transaction.description,
    categoryId: transaction.categoryId,
    categoryName: category?.name ?? '',
    categoryIcon: category?.icon ?? '',
    categoryColor: category?.color ?? '',
    date: transaction.date,
    createdAt: transaction.createdAt,
    category: category
      ? {
          id: category.id,
          name: category.name,
          icon: category.icon,
          color: category.color,
          kind: category.kind,
          segment: category.segment,
          tags: category.tags
        }
      : null
  };
};

const SORTERS = {
  date: (a, b) => a.date.localeCompare(b.date),
  amount: (a, b) => a.amount - b.amount,
  description: (a, b) => a.description.localeCompare(b.description, 'pt-BR')
};

export const registerTransactionRoutes = (router) => {
  router.defineRoute('GET', BASE, ({ state, query }) => {
    let items = [...state.transactions];

    const type = Number.parseInt(query.type, 10);
    if (type === 1 || type === 2) items = items.filter((t) => t.type === type);

    const categoryId = Number.parseInt(query.categoryId, 10);
    if (Number.isFinite(categoryId)) items = items.filter((t) => t.categoryId === categoryId);

    const search = String(query.q ?? '').trim().toLowerCase();
    if (search) items = items.filter((t) => t.description.toLowerCase().includes(search));

    const sorter = SORTERS[String(query.sortBy || 'date').toLowerCase()] || SORTERS.date;
    const desc = String(query.sortOrder || 'desc').toLowerCase() !== 'asc';
    items.sort((a, b) => (desc ? sorter(b, a) : sorter(a, b)));

    const result = paginate(items, query.page, query.pageSize, 10);
    return json(200, { ...result, items: result.items.map((t) => toTransactionResponse(t, state.categories)) });
  });

  router.defineRoute('POST', BASE, ({ state, body, path, now }) => {
    if (!body.ok) return INVALID_JSON(path);
    const read = readCreateTransaction(body.value);
    if (!read.ok) return INVALID_JSON(path);

    const errors = validateCreateTransaction(read.dto, now);
    if (Object.keys(errors).length > 0) return problem(errors, path);

    if (!state.categories.some((c) => c.id === read.dto.categoryId)) {
      return json(400, { message: 'Categoria inválida ou não pertence ao usuário.' });
    }

    const transaction = {
      id: state.nextTransactionId++,
      amount: read.dto.amount,
      type: read.dto.type,
      description: read.dto.description,
      categoryId: read.dto.categoryId,
      date: read.dto.date.toISOString(),
      createdAt: now.toISOString()
    };
    state.transactions.push(transaction);

    return json(201, toTransactionResponse(transaction, state.categories), {
      Location: `${BASE}/${transaction.id}`
    });
  });

  router.defineRoute('DELETE', `${BASE}/{id}`, ({ state, params, path }) => {
    // [HttpDelete("{id}")] com int id: valor não numérico falha no binding
    // e cai no InvalidModelStateResponseFactory (400), antes da action.
    if (!/^-?\d+$/.test(params.id)) {
      return problem({ id: [`The value '${params.id}' is not valid.`] }, path);
    }
    const id = Number.parseInt(params.id, 10);
    const index = state.transactions.findIndex((t) => t.id === id);
    if (index === -1) return json(404, { message: 'Transação não encontrada.' });
    state.transactions.splice(index, 1);
    return { status: 204, body: null, headers: {} };
  });
};
