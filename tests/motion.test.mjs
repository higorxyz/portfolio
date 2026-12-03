import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scrollProgress, revealedCount, typewriterFrame, formatLocalTime } from '../src/utils/motion.js';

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

test('revealedCount arredonda e fica entre 0 e total', () => {
  assert.equal(revealedCount(0, 8), 0);
  assert.equal(revealedCount(1, 8), 8);
  assert.equal(revealedCount(0.5, 8), 4);
  assert.equal(revealedCount(-1, 8), 0);
  assert.equal(revealedCount(2, 8), 8);
  assert.equal(revealedCount(0.5, 0), 0);
});

test('typewriterFrame digita, segura, apaga e passa para a próxima linha', () => {
  const lines = ['abc', 'de'];
  const opts = { charMs: 100, holdMs: 1000, gapMs: 200 };
  // linha 0: digita 300 ms, segura 1000, vazio 200 → 1500 ms
  assert.deepEqual(typewriterFrame(lines, 0, opts), { index: 0, text: '' });
  assert.deepEqual(typewriterFrame(lines, 150, opts), { index: 0, text: 'a' });
  assert.deepEqual(typewriterFrame(lines, 300, opts), { index: 0, text: 'abc' });
  assert.deepEqual(typewriterFrame(lines, 1299, opts), { index: 0, text: 'abc' });
  assert.deepEqual(typewriterFrame(lines, 1300, opts), { index: 0, text: '' });
  // linha 1 começa em 1500
  assert.deepEqual(typewriterFrame(lines, 1500, opts), { index: 1, text: '' });
  assert.deepEqual(typewriterFrame(lines, 1650, opts), { index: 1, text: 'd' });
  // ciclo total = 1500 + (200 + 1000 + 200) = 2900 → volta à linha 0
  assert.deepEqual(typewriterFrame(lines, 2900 + 150, opts), { index: 0, text: 'a' });
});

test('typewriterFrame lida com lista vazia e tempo negativo', () => {
  assert.deepEqual(typewriterFrame([], 500), { index: 0, text: '' });
  assert.deepEqual(typewriterFrame(['abc'], -50, { charMs: 100, holdMs: 100, gapMs: 100 }), { index: 0, text: '' });
});

test('formatLocalTime mostra HH:MM no fuso de São Paulo', () => {
  // 2026-12-03 15:07 UTC = 12:07 em São Paulo (UTC-3, sem horário de verão)
  const date = new Date('2026-12-03T15:07:00Z');
  assert.equal(formatLocalTime(date, 'pt-BR'), '12:07');
  assert.equal(formatLocalTime(date, 'en-US'), '12:07');
  assert.equal(formatLocalTime(new Date('2026-12-03T02:05:00Z'), 'pt-BR'), '23:05');
});
