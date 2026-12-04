import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTimeline, GRAPH_WEEKS, sumCounts } from '../src/utils/contributions.js';

const TODAY = new Date(2026, 11, 3); // quinta, 3/dez/2026 (hora local)

test('o gráfico mostra os últimos 6 meses (26 semanas), terminando na semana de hoje', () => {
  assert.equal(GRAPH_WEEKS, 26);
  const { weeks, days } = buildTimeline(new Map(), 'pt-BR', { today: TODAY });
  assert.equal(weeks.length, 26);
  assert.equal(days.length, 26 * 7);
  // A última semana vai até o sábado da semana atual.
  const last = days[days.length - 1].date;
  assert.equal(last.getDay(), 6);
  assert.ok(last >= TODAY);
  // Cada semana começa no domingo.
  assert.ok(weeks.every((week) => week[0].date.getDay() === 0));
});

test('sumCounts soma só os dias que aparecem no gráfico', () => {
  const key = (d) => d.toISOString().split('T')[0];
  const inside = new Date(2026, 10, 20);
  const outside = new Date(2026, 0, 10); // fora dos 6 meses
  const map = new Map([[key(inside), 4], [key(outside), 100]]);
  const { days } = buildTimeline(map, 'pt-BR', { today: TODAY });
  assert.equal(sumCounts(days), 4);
});

test('rótulos de mês: o primeiro na semana 0 e nunca dois colados', () => {
  const { months } = buildTimeline(new Map(), 'pt-BR', { today: TODAY });
  assert.equal(months[0].weekIndex, 0);
  for (let i = 1; i < months.length; i += 1) {
    assert.ok(months[i].weekIndex - months[i - 1].weekIndex >= 2);
  }
});

test('cellSizeFor: a célula cresce com a largura disponível, entre 11 e 22 px', async () => {
  const { cellSizeFor } = await import('../src/utils/contributions.js');
  assert.equal(cellSizeFor(1176), 22);  // desktop: limite superior
  assert.equal(cellSizeFor(320), 11);   // celular: limite inferior (rola na horizontal)
  assert.equal(cellSizeFor(600), 18);   // (600 - 40) / 26 = 21.5 → 21 - 3 de espaço = 18
  assert.equal(cellSizeFor(0), 11);
});
