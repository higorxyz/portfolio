import { json, problem } from '../http.js';
import { paginate } from '../paging.js';
import { bindDto, bindQuery, readBody } from '../binding.js';
import { CREATE_TRANSACTION_FIELDS, validateCreateTransaction } from '../validation.js';

// TransactionsController (GetAll, Create, Delete) com TransactionResponseDto.

const BASE = '/api/v2/transactions';

/**
 * TransactionResponseDto. `category` só vem preenchido quando a consulta
 * inclui a categoria: GetById (e portanto a resposta do POST) e o GetAll com
 * ?include=category. No GetAll padrão, TransactionService.MapProjection
 * deixa Category null.
 */
export const toTransactionResponse = (transaction, categories, { includeCategory = false } = {}) => {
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
    category:
      includeCategory && category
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
  router.defineRoute('GET', BASE, ({ state, query, path }) => {
    const bound = bindQuery(
      query,
      { page: 'int', pageSize: 'int', type: 'TransactionType', categoryId: 'int' },
      path
    );
    if (!bound.ok) return bound.response;
    const { page, pageSize, type, categoryId } = bound.values;

    let items = [...state.transactions];
    if (type !== undefined) items = items.filter((t) => t.type === type);
    if (categoryId !== undefined) items = items.filter((t) => t.categoryId === categoryId);

    // ApplyFilters: LIKE '%q%' na descrição OU no nome da categoria. Em
    // produção (PostgreSQL) o LIKE diferencia maiúsculas.
    const search = String(query.q ?? '').trim();
    if (search) {
      const categoryName = (t) => state.categories.find((c) => c.id === t.categoryId)?.name ?? '';
      items = items.filter((t) => t.description.includes(search) || categoryName(t).includes(search));
    }

    const sorter = SORTERS[String(query.sortBy || 'date').toLowerCase()] || SORTERS.date;
    const desc = String(query.sortOrder || 'desc').toLowerCase() !== 'asc';
    items.sort((a, b) => (desc ? sorter(b, a) : sorter(a, b)));

    const includeCategory = String(query.include ?? '')
      .split(',')
      .map((part) => part.trim().toLowerCase())
      .includes('category');

    const result = paginate(items, page, pageSize, 10);
    return json(200, {
      ...result,
      items: result.items.map((t) => toTransactionResponse(t, state.categories, { includeCategory }))
    });
  });

  router.defineRoute('POST', BASE, ({ state, rawBody, path, now }) => {
    const body = readBody(rawBody, 'dto', path);
    if (!body.ok) return body.response;
    const bound = bindDto(body.value, rawBody, CREATE_TRANSACTION_FIELDS, {
      param: 'dto',
      typeName: 'CleverBudget.Core.DTOs.CreateTransactionDto',
      path
    });
    if (!bound.ok) return bound.response;

    const errors = validateCreateTransaction(bound.dto, now);
    if (Object.keys(errors).length > 0) return problem(errors, path);

    if (!state.categories.some((c) => c.id === bound.dto.categoryId)) {
      return json(400, { message: 'Categoria inválida ou não pertence ao usuário.' });
    }

    const transaction = {
      id: state.nextTransactionId++,
      amount: bound.dto.amount,
      type: bound.dto.type,
      description: bound.dto.description,
      categoryId: bound.dto.categoryId,
      date: bound.dto.date.toISOString(),
      createdAt: now.toISOString()
    };
    state.transactions.push(transaction);

    return json(201, toTransactionResponse(transaction, state.categories, { includeCategory: true }), {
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
