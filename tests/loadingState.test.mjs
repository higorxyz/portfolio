import test from 'node:test';
import assert from 'node:assert/strict';
import {
  skeletonVisibility,
  nextSkeletonCheck,
  parseStatsCache,
  rollingDigits,
} from '../src/utils/loadingState.js';

const opts = { delayMs: 200, minMs: 400 };

test('skeleton só aparece depois do atraso e fica o tempo mínimo', () => {
  assert.deepEqual(skeletonVisibility(0, null, 100, opts), { visible: false, pending: true });
  assert.deepEqual(skeletonVisibility(0, 150, 160, opts), { visible: false, pending: false });
  assert.deepEqual(skeletonVisibility(0, null, 250, opts), { visible: true, pending: true });
  assert.deepEqual(skeletonVisibility(0, 300, 450, opts), { visible: true, pending: true });
  assert.deepEqual(skeletonVisibility(0, 300, 600, opts), { visible: false, pending: false });
  assert.deepEqual(skeletonVisibility(0, 1500, 1500, opts), { visible: false, pending: false });
});

test('carga que começa e termina no mesmo instante nunca mostra skeleton', () => {
  assert.deepEqual(skeletonVisibility(50, 50, 50, opts), { visible: false, pending: false });
});

test('próxima verificação: no atraso, no fim do mínimo, ou nunca', () => {
  assert.equal(nextSkeletonCheck(0, null, 0, opts), 200);
  assert.equal(nextSkeletonCheck(0, null, 120, opts), 80);
  assert.equal(nextSkeletonCheck(0, 150, 150, opts), null);
  // visível e ainda carregando: espera o fim da carga, não um timer
  assert.equal(nextSkeletonCheck(0, null, 250, opts), null);
  // terminou aos 300: some aos 600 (200 de atraso + 400 de mínimo)
  assert.equal(nextSkeletonCheck(0, 300, 300, opts), 300);
  assert.equal(nextSkeletonCheck(0, 900, 900, opts), null);
});

test('cache dos números: aceita só inteiros não negativos', () => {
  assert.deepEqual(
    parseStatsCache('{"publicRepos":12,"liveProjects":4,"contributions":530}'),
    { publicRepos: 12, liveProjects: 4, contributions: 530 }
  );
  assert.deepEqual(parseStatsCache('{"publicRepos":12,"contributions":"x"}'), { publicRepos: 12 });
  assert.equal(parseStatsCache('{"publicRepos":-1}'), null);
  assert.equal(parseStatsCache('não é json'), null);
  assert.equal(parseStatsCache(null), null);
});

test('dígitos do contador: chave pela posição a partir da direita', () => {
  assert.deepEqual(rollingDigits('1.234'), [
    { key: 'p4', char: '1', digit: 1 },
    { key: 'p3', char: '.', digit: null },
    { key: 'p2', char: '2', digit: 2 },
    { key: 'p1', char: '3', digit: 3 },
    { key: 'p0', char: '4', digit: 4 },
  ]);
  // 9 → 10: o "0" fica na mesma coluna (p0) que o "9" ocupava
  assert.equal(rollingDigits('9')[0].key, 'p0');
  assert.equal(rollingDigits('10')[1].key, 'p0');
});
