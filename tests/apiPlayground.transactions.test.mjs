import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NOW, authedApi } from './helpers/playground.mjs';

const TX = '/api/v2/transactions';
const today = NOW.toISOString();
const valid = { amount: 89.9, type: 2, description: 'Mercado da semana', categoryId: 2, date: today };

const errorsFor = async (body) => {
  const { call } = await authedApi();
  const res = await call('POST', TX, body);
  assert.equal(res.status, 400);
  return res.body.errors;
};

test('GET categories → 6 categorias ordenadas por nome, com metadados de página', async () => {
  const { call } = await authedApi();
  const res = await call('GET', '/api/v2/categories');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.items.map((c) => c.name), ['Alimentação', 'Investimentos', 'Lazer', 'Moradia', 'Salário', 'Transporte']);
  assert.equal(res.body.pageSize, 20);
  assert.equal(res.body.totalCount, 6);
  assert.equal(res.body.totalPages, 1);
  assert.equal(res.body.hasNextPage, false);
  assert.deepEqual(
    Object.keys(res.body.items[0]).sort(),
    ['color', 'createdAt', 'icon', 'id', 'isDefault', 'kind', 'name', 'segment', 'tags', 'usage']
  );
});

test('GET transactions padrão → 8 itens, page 1, pageSize 10, ordem por data desc', async () => {
  const { call } = await authedApi();
  const res = await call('GET', TX);
  assert.equal(res.status, 200);
  assert.equal(res.body.items.length, 8);
  assert.equal(res.body.page, 1);
  assert.equal(res.body.pageSize, 10);
  assert.equal(res.body.totalPages, 1);
  const dates = res.body.items.map((t) => t.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
});

test('filtros: type=2 só despesas; q=Mercado pela descrição; categoryId filtra', async () => {
  const { call } = await authedApi();
  const expenses = await call('GET', `${TX}?type=2`);
  assert.ok(expenses.body.items.length > 0);
  assert.ok(expenses.body.items.every((t) => t.type === 2));
  const search = await call('GET', `${TX}?q=Mercado`);
  assert.equal(search.body.items.length, 2);
  const byCategory = await call('GET', `${TX}?categoryId=1`);
  assert.ok(byCategory.body.items.every((t) => t.categoryId === 1));
  assert.equal(byCategory.body.items.length, 2);
});

test('pageSize=500 vira 100; page=99 → lista vazia com totalCount 8', async () => {
  const { call } = await authedApi();
  const big = await call('GET', `${TX}?pageSize=500`);
  assert.equal(big.body.pageSize, 100);
  const far = await call('GET', `${TX}?page=99`);
  assert.deepEqual(far.body.items, []);
  assert.equal(far.body.totalCount, 8);
  assert.equal(far.body.hasNextPage, false);
  assert.equal(far.body.hasPreviousPage, true);
});

test('Amount: zero e acima de 1.000.000', async () => {
  assert.deepEqual((await errorsFor({ ...valid, amount: 0 })).Amount, ['Valor deve ser maior que zero.']);
  assert.deepEqual((await errorsFor({ ...valid, amount: 1000001 })).Amount, ['Valor não pode ser maior que 1.000.000.']);
});

test('Type fora do enum', async () => {
  assert.deepEqual((await errorsFor({ ...valid, type: 7 })).Type, ['Tipo de transação inválido.']);
});

test('Description: vazia, curta e longa', async () => {
  assert.deepEqual((await errorsFor({ ...valid, description: '' })).Description, [
    'Descrição é obrigatória.',
    'Descrição deve ter pelo menos 3 caracteres.'
  ]);
  assert.deepEqual((await errorsFor({ ...valid, description: 'ab' })).Description, ['Descrição deve ter pelo menos 3 caracteres.']);
  assert.deepEqual((await errorsFor({ ...valid, description: 'x'.repeat(501) })).Description, [
    'Descrição não pode ter mais de 500 caracteres.'
  ]);
});

test('CategoryId e Date', async () => {
  assert.deepEqual((await errorsFor({ ...valid, categoryId: 0 })).CategoryId, ['Categoria é obrigatória.']);
  const future = new Date(NOW.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString();
  assert.deepEqual((await errorsFor({ ...valid, date: future })).Date, ['Data não pode ser no futuro.']);
});

test('corpo vazio acumula Amount, Type, Description, CategoryId e Date', async () => {
  const errors = await errorsFor({});
  assert.deepEqual(Object.keys(errors), ['Amount', 'Type', 'Description', 'CategoryId', 'Date']);
  assert.deepEqual(errors.Date, ['Data é obrigatória.']);
});

test('400 de validação tem title, status, detail, instance e Content-Type problem+json', async () => {
  const { call } = await authedApi();
  const res = await call('POST', TX, { ...valid, amount: 0 });
  assert.equal(res.headers['Content-Type'], 'application/problem+json');
  assert.equal(res.body.title, 'Erro de validação');
  assert.equal(res.body.status, 400);
  assert.equal(res.body.detail, 'Um ou mais campos estão inválidos.');
  assert.equal(res.body.instance, TX);
});

test('amount "abc" e JSON quebrado → 400 com erro de desserialização', async () => {
  assert.ok((await errorsFor({ ...valid, amount: 'abc' }))['$.amount']);
  assert.ok((await errorsFor('{ "amount": ')).$);
});

test('categoryId inexistente → 400 com a mensagem do controller', async () => {
  const { call } = await authedApi();
  const res = await call('POST', TX, { ...valid, categoryId: 999 });
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, { message: 'Categoria inválida ou não pertence ao usuário.' });
});

test('POST válido → 201 + Location; aparece no GET; DELETE → 204; DELETE de novo → 404', async () => {
  const { call } = await authedApi();
  const created = await call('POST', TX, valid);
  assert.equal(created.status, 201);
  assert.equal(created.headers.Location, `${TX}/9`);
  assert.deepEqual(
    Object.keys(created.body).sort(),
    ['amount', 'category', 'categoryColor', 'categoryIcon', 'categoryId', 'categoryName', 'createdAt', 'date', 'description', 'id', 'type']
  );
  assert.equal(created.body.categoryName, 'Alimentação');
  assert.deepEqual(Object.keys(created.body.category).sort(), ['color', 'icon', 'id', 'kind', 'name', 'segment', 'tags']);
  // Resposta do POST vem de GetById, que inclui a categoria.

  const list = await call('GET', TX);
  assert.equal(list.body.totalCount, 9);
  assert.equal(list.body.items[0].id, 9);

  const removed = await call('DELETE', `${TX}/9`);
  assert.equal(removed.status, 204);
  assert.equal(removed.body, null);
  const again = await call('DELETE', `${TX}/9`);
  assert.equal(again.status, 404);
  assert.deepEqual(again.body, { message: 'Transação não encontrada.' });
});

test('DELETE com id não numérico → 400 de validação (binding do int id), não 404', async () => {
  const { call } = await authedApi();
  const res = await call('DELETE', `${TX}/abc`);
  assert.equal(res.status, 400);
  assert.deepEqual(res.body.errors, { id: ["The value 'abc' is not valid."] });
});
