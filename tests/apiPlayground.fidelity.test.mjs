import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NOW, makeApi, authedApi } from './helpers/playground.mjs';
import { createMockTransport } from '../src/features/api-playground/transport.js';

const TX = '/api/v2/transactions';
const valid = { amount: 89.9, type: 2, description: 'Mercado da semana', categoryId: 2, date: NOW.toISOString() };
const CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims';

// --- Desserialização (System.Text.Json com JsonSerializerDefaults.Web) ---

test('tipo errado: chave "$.amount", mensagem do System.Text.Json e entrada "dto"', async () => {
  const { call } = await authedApi();
  const res = await call('POST', TX, { ...valid, amount: 'abc' });
  assert.equal(res.status, 400);
  assert.match(res.body.errors['$.amount'][0], /^The JSON value could not be converted to System\.Decimal\. Path: \$\.amount \| LineNumber: \d+ \| BytePositionInLine: \d+\.$/);
  assert.deepEqual(res.body.errors.dto, ['The dto field is required.']);
});

test('JSON quebrado: chave "$" com mensagem do leitor JSON e entrada "dto"', async () => {
  const { call } = await authedApi();
  const res = await call('POST', TX, '{ "amount": ');
  assert.equal(res.status, 400);
  assert.match(res.body.errors.$[0], /Path: \$.* \| LineNumber: \d+ \| BytePositionInLine: \d+\.$/);
  assert.deepEqual(res.body.errors.dto, ['The dto field is required.']);
});

test('corpo vazio: chave "" e entrada "dto"', async () => {
  const { call } = await authedApi();
  const res = await call('POST', TX, '');
  assert.equal(res.status, 400);
  assert.deepEqual(res.body.errors, {
    '': ['A non-empty request body is required.'],
    dto: ['The dto field is required.']
  });
});

test('números em string são aceitos (NumberHandling AllowReadingFromString)', async () => {
  const { call } = await authedApi();
  const res = await call('POST', TX, { ...valid, amount: '89.9', categoryId: '2' });
  assert.equal(res.status, 201);
  assert.equal(res.body.amount, 89.9);
  assert.equal(res.body.categoryId, 2);
});

test('data fora do ISO 8601 → 400 em "$.date" (System.DateTime)', async () => {
  const { call } = await authedApi();
  const res = await call('POST', TX, { ...valid, date: '11/20/2026' });
  assert.equal(res.status, 400);
  assert.match(res.body.errors['$.date'][0], /could not be converted to System\.DateTime/);
});

test('login com e-mail numérico → 400 em "$.email" com entrada "loginDto"', async () => {
  const res = await makeApi().send({ method: 'POST', path: '/api/v2/auth/login', body: '{"email":123,"password":"x"}' });
  assert.equal(res.status, 400);
  assert.match(res.body.errors['$.email'][0], /could not be converted to System\.String/);
  assert.deepEqual(res.body.errors.loginDto, ['The loginDto field is required.']);
});

// --- Listagem de transações ---

test('itens da listagem têm category null, salvo com include=category', async () => {
  const { call } = await authedApi();
  const plain = await call('GET', TX);
  assert.ok(plain.body.items.every((t) => t.category === null));
  const included = await call('GET', `${TX}?include=category`);
  assert.ok(included.body.items.every((t) => t.category && t.category.id === t.categoryId));
});

test('q busca também no nome da categoria e diferencia maiúsculas (LIKE no PostgreSQL)', async () => {
  const { call } = await authedApi();
  const byCategory = await call('GET', `${TX}?q=Lazer`);
  assert.deepEqual(byCategory.body.items.map((t) => t.description), ['Cinema com amigos']);
  const lower = await call('GET', `${TX}?q=mercado`);
  assert.equal(lower.body.totalCount, 0);
});

// --- Binding de query tipada ---

test('page=abc → 400 { page: ["The value \'abc\' is not valid."] }', async () => {
  const { call } = await authedApi();
  const res = await call('GET', `${TX}?page=abc`);
  assert.equal(res.status, 400);
  assert.deepEqual(res.body.errors, { page: ["The value 'abc' is not valid."] });
});

test('type=3 → 400 "is invalid"; type=Expense aceito pelo nome', async () => {
  const { call } = await authedApi();
  const invalid = await call('GET', `${TX}?type=3`);
  assert.equal(invalid.status, 400);
  assert.deepEqual(invalid.body.errors, { type: ["The value '3' is invalid."] });
  const byName = await call('GET', `${TX}?type=Expense`);
  assert.equal(byName.status, 200);
  assert.ok(byName.body.items.every((t) => t.type === 2));
});

test('categoryId=2abc e startDate inválido → 400', async () => {
  const { call } = await authedApi();
  assert.deepEqual((await call('GET', `${TX}?categoryId=2abc`)).body.errors, { categoryId: ["The value '2abc' is not valid."] });
  const summary = await call('GET', '/api/v2/reports/summary?startDate=abc');
  assert.equal(summary.status, 400);
  assert.deepEqual(summary.body.errors, { startDate: ["The value 'abc' is not valid."] });
});

test('data além do ano 9999 → 400, não exceção', async () => {
  const { call } = await authedApi();
  const res = await call('GET', '/api/v2/reports/summary?startDate=%2B275760-09-13T00:00:00Z');
  assert.equal(res.status, 400);
});

// --- Token e dados iniciais ---

test('claims do JWT iguais às do AuthService', async () => {
  const api = makeApi();
  const res = await api.send({ method: 'POST', path: '/api/v2/auth/login', body: JSON.stringify({ email: 'demo@cleverbudget.dev', password: 'Demo@123' }) });
  const payload = JSON.parse(Buffer.from(res.body.token.split('.')[1], 'base64url').toString('utf8'));
  assert.deepEqual(Object.keys(payload).sort(), [
    `${CLAIM}/emailaddress`, `${CLAIM}/name`, `${CLAIM}/nameidentifier`, 'aud', 'exp', 'iss', 'jti'
  ].sort());
  assert.equal(payload[`${CLAIM}/emailaddress`], 'demo@cleverbudget.dev');
  assert.equal(payload[`${CLAIM}/name`], 'Ana Souza');
  assert.equal(payload.iss, 'CleverBudget');
  assert.equal(payload.aud, 'CleverBudgetUsers');
});

test('descrições do salário acompanham o mês da data (não ficam presas em novembro)', async () => {
  const december = new Date('2026-12-20T12:00:00Z');
  const api = createMockTransport({ now: () => december, latency: [0, 0] });
  const login = await api.send({ method: 'POST', path: '/api/v2/auth/login', body: JSON.stringify({ email: 'demo@cleverbudget.dev', password: 'Demo@123' }) });
  const res = await api.send({ method: 'GET', path: `${TX}?q=Salário`, headers: { Authorization: `Bearer ${login.body.token}` } });
  assert.deepEqual(res.body.items.map((t) => t.description), ['Salário de dezembro', 'Salário de novembro']);
});
