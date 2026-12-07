import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scrollProgress, bootLogFrame, bootLogDuration, BUILD_LOG_PULSE_END_MS, formatLocalTime } from '../src/utils/motion.js';

test('scrollProgress: 0 antes de entrar, 1 depois de passar, linear no meio', () => {
  const vh = 1000;
  // start = 0.85 → começa quando o topo está em 850; end = 0.35 → termina quando o fim está em 350.
  assert.equal(scrollProgress(900, 200, vh), 0);
  assert.equal(scrollProgress(850, 200, vh), 0);
  assert.equal(scrollProgress(150, 200, vh), 1); // fim em 350
  assert.equal(scrollProgress(-500, 200, vh), 1);
  // distância total = (850) - (350 - 200) = 700; no meio do caminho → 0.5
  assert.equal(scrollProgress(500, 200, vh), 0.5);
});

test('scrollProgress aceita start/end e nunca devolve NaN', () => {
  assert.equal(scrollProgress(1000, 0, 1000, { start: 1, end: 0 }), 0);
  assert.equal(scrollProgress(0, 0, 1000, { start: 1, end: 0 }), 1);
  assert.equal(scrollProgress(100, 0, 0), 1);
  assert.ok(Number.isFinite(scrollProgress(0, 0, 1000, { start: 0.5, end: 0.5 })));
});

test('bootLogFrame digita cada linha uma vez, em sequência, e termina', () => {
  const lines = ['abc', 'de'];
  const opts = { startMs: 100, charMs: 10, lineGapMs: 50 };
  assert.deepEqual(bootLogFrame(lines, 0, opts), { texts: ['', ''], active: 0, done: false });
  assert.deepEqual(bootLogFrame(lines, 120, opts), { texts: ['ab', ''], active: 0, done: false });
  // primeira linha completa (100 + 30); pausa de 50 antes da segunda
  assert.deepEqual(bootLogFrame(lines, 150, opts), { texts: ['abc', ''], active: 1, done: false });
  assert.deepEqual(bootLogFrame(lines, 190, opts), { texts: ['abc', 'd'], active: 1, done: false });
  assert.equal(bootLogDuration(lines, opts), 100 + 30 + 50 + 20);
  assert.deepEqual(bootLogFrame(lines, 200, opts), { texts: ['abc', 'de'], active: -1, done: true });
  assert.deepEqual(bootLogFrame(lines, 99999, opts), { texts: ['abc', 'de'], active: -1, done: true });
});

test('bootLogFrame lida com lista vazia e tempo negativo', () => {
  assert.deepEqual(bootLogFrame([], 500), { texts: [], active: -1, done: true });
  assert.deepEqual(bootLogFrame(['abc'], -50, { startMs: 0, charMs: 10 }), { texts: [''], active: 0, done: false });
});

test('build-log do hero para de se mexer antes de 5 s nos dois idiomas (WCAG 2.2.2)', async () => {
  const { translations } = await import('../src/config/translations.js');
  for (const language of ['pt', 'en']) {
    const lines = ['hero.typed1', 'hero.typed2', 'hero.typed3'].map((key) => translations[language][key]);
    // folga para o sinal no fio, que termina em BUILD_LOG_PULSE_END_MS
    assert.ok(bootLogDuration(lines) <= 4000, `${language}: ${bootLogDuration(lines)} ms`);
  }
  assert.ok(BUILD_LOG_PULSE_END_MS < 5000);
});

test('formatLocalTime mostra HH:MM no fuso de São Paulo', () => {
  // 2026-12-03 15:07 UTC = 12:07 em São Paulo (UTC-3, sem horário de verão)
  const date = new Date('2026-12-03T15:07:00Z');
  assert.equal(formatLocalTime(date, 'pt-BR'), '12:07');
  assert.equal(formatLocalTime(date, 'en-US'), '12:07');
  assert.equal(formatLocalTime(new Date('2026-12-03T02:05:00Z'), 'pt-BR'), '23:05');
});
