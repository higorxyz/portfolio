import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NOW, authedApi } from './helpers/playground.mjs';
import { ENDPOINTS } from '../src/features/api-playground/endpoints.js';
import { buildCurl } from '../src/features/api-playground/curl.js';

const SUMMARY = '/api/v2/reports/summary';

// Seed com NOW = 2026-11-15T12:00Z: período atual 15/out–15/nov (31 dias) tem
// receita 5200 e despesas 1800 + 412,35 + 38,9 + 64 + 500 = 2815,25; o período
// anterior (31 dias antes) tem receita 5200 e despesa 389,7.
test('resumo padrão com o seed bate com o cálculo do ReportService', async () => {
  const { call } = await authedApi();
  const res = await call('GET', SUMMARY);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, {
    totalIncome: 5200,
    totalExpenses: 2815.25,
    balance: 2384.75,
    transactionCount: 6,
    startDate: '2026-10-15T12:00:00.000Z',
    endDate: NOW.toISOString(),
    incomeChangePercentage: 0,
    expenseChangePercentage: 622.41,
    balanceChangePercentage: -50.42,
    averageDailySpend: 90.81,
    savingsRatePercentage: 45.86
  });
});

test('criar despesa de 100 soma em totalExpenses e reduz balance; apagar volta', async () => {
  const { call } = await authedApi();
  const created = await call('POST', '/api/v2/transactions', {
    amount: 100, type: 2, description: 'Livro', categoryId: 5, date: NOW.toISOString()
  });
  assert.equal(created.status, 201);
  const after = await call('GET', SUMMARY);
  assert.equal(after.body.totalExpenses, 2915.25);
  assert.equal(after.body.balance, 2284.75);
  assert.equal(after.body.transactionCount, 7);
  await call('DELETE', `/api/v2/transactions/${created.body.id}`);
  const back = await call('GET', SUMMARY);
  assert.equal(back.body.totalExpenses, 2815.25);
});

test('startDate maior que endDate é invertido', async () => {
  const { call } = await authedApi();
  const res = await call('GET', `${SUMMARY}?startDate=2026-11-15T12:00:00Z&endDate=2026-10-15T12:00:00Z`);
  assert.equal(res.body.startDate, '2026-10-15T12:00:00.000Z');
  assert.equal(res.body.endDate, '2026-11-15T12:00:00.000Z');
  assert.equal(res.body.totalExpenses, 2815.25);
});

test('buildCurl com corpo e Authorization gera o comando exato', () => {
  const curl = buildCurl({
    method: 'POST',
    path: '/api/v2/transactions',
    query: { page: '1', q: '' },
    headers: { Authorization: 'Bearer abc', 'Content-Type': 'application/json' },
    body: '{"amount":10}'
  });
  assert.equal(
    curl,
    "curl -X POST 'https://api.cleverbudget.example/api/v2/transactions?page=1' \\\n" +
      "  -H 'Authorization: Bearer abc' \\\n" +
      "  -H 'Content-Type: application/json' \\\n" +
      "  -d '{\"amount\":10}'"
  );
});

test('buildCurl escapa aspas simples do corpo e omite -d sem corpo', () => {
  assert.match(buildCurl({ method: 'POST', path: '/x', body: '{"d":"it\'s"}' }), /-d '\{"d":"it'\\''s"\}'$/);
  assert.equal(buildCurl({ method: 'GET', path: '/x' }), "curl -X GET 'https://api.cleverbudget.example/x'");
});

test('ENDPOINTS: os 6 endpoints, textos em pt e en, passos 1–3 únicos', () => {
  assert.deepEqual(
    ENDPOINTS.map((e) => `${e.method} ${e.path}`),
    [
      'POST /api/v2/auth/login',
      'GET /api/v2/categories',
      'GET /api/v2/transactions',
      'POST /api/v2/transactions',
      'DELETE /api/v2/transactions/{id}',
      'GET /api/v2/reports/summary'
    ]
  );
  for (const endpoint of ENDPOINTS) {
    for (const key of ['label', 'description']) {
      assert.ok(endpoint[key].pt && endpoint[key].en, `${endpoint.id}.${key}`);
    }
    assert.equal(endpoint.auth, endpoint.path !== '/api/v2/auth/login');
  }
  const steps = ENDPOINTS.filter((e) => e.step).map((e) => [e.step, e.id]);
  assert.deepEqual(steps.map(([s]) => s).sort(), [1, 2, 3]);
  assert.equal(ENDPOINTS.find((e) => e.step === 1).path, '/api/v2/auth/login');
  assert.equal(ENDPOINTS.find((e) => e.step === 3).path, SUMMARY);
});

test('corpo de exemplo do POST usa o momento atual, então a transação entra no resumo na hora', async () => {
  const { exampleBodyText } = await import('../src/features/api-playground/endpoints.js');
  const early = new Date('2026-11-15T08:30:45.123Z'); // antes do meio-dia UTC
  const body = JSON.parse(exampleBodyText(ENDPOINTS.find((e) => e.id === 'transactions-create'), early));
  assert.equal(body.date, '2026-11-15T08:30:45Z');
});
