import { test } from 'node:test';
import assert from 'node:assert/strict';
import { typingSteps, originTransform, revealRadius, stackCover } from '../src/utils/motion.js';

test('typingSteps apaga até o prefixo em comum e digita o resto, terminando no destino', () => {
  assert.deepEqual(typingSteps('/sobre', '/so'), ['/sobr', '/sob', '/so']);
  assert.deepEqual(typingSteps('', '/ab'), ['/', '/a', '/ab']);
  assert.deepEqual(typingSteps('/ab', ''), ['/a', '/', '']);
  // de /sobre para /projetos: apaga até "/" e digita "projetos"
  const steps = typingSteps('/sobre', '/projetos');
  assert.equal(steps[4], '/');
  assert.equal(steps.at(-1), '/projetos');
  assert.equal(steps.length, 5 + 8);
  // continuação do caminho: só digita o que falta
  assert.deepEqual(typingSteps('/projetos', '/projetos/ab'), ['/projetos/', '/projetos/a', '/projetos/ab']);
});

test('typingSteps sem mudança não gera passos', () => {
  assert.deepEqual(typingSteps('/a', '/a'), []);
  assert.deepEqual(typingSteps('', ''), []);
});

test('originTransform: deslocamento entre centros e escala inicial limitada', () => {
  const target = { left: 100, top: 100, width: 600, height: 400 }; // centro 400,300
  const origin = { left: 40, top: 500, width: 120, height: 40 };   // centro 100,520
  const { dx, dy, scale } = originTransform(origin, target);
  assert.equal(dx, -300);
  assert.equal(dy, 220);
  assert.equal(scale, 0.2); // 120 / 600
  // origem minúscula: nunca abaixo de 0.1; origem enorme: nunca acima de 1
  assert.equal(originTransform({ left: 0, top: 0, width: 1, height: 1 }, target).scale, 0.1);
  assert.equal(originTransform({ left: 0, top: 0, width: 2000, height: 2000 }, target).scale, 1);
});

test('revealRadius: distância do clique até o canto mais longe da tela', () => {
  assert.equal(revealRadius(0, 0, 300, 400), 500);
  assert.equal(revealRadius(300, 400, 300, 400), 500);
  assert.equal(revealRadius(150, 200, 300, 400), 250);
});

test('stackCover: o card coberto encolhe e escurece conforme o próximo sobe', () => {
  assert.deepEqual(stackCover(100, 600, 400), { scale: 1, brightness: 1 }); // próximo ainda longe
  const full = stackCover(100, 116, 400); // próximo quase todo por cima (só o deslocamento de 16px)
  assert.ok(full.scale < 1 && full.scale >= 0.95);
  assert.ok(full.brightness < 1 && full.brightness >= 0.7);
  const half = stackCover(100, 300, 400);
  assert.ok(half.scale > full.scale && half.scale < 1);
  assert.deepEqual(stackCover(100, 600, 0), { scale: 1, brightness: 1 }); // altura inválida
});

test('scrambleFrame: começa no texto antigo, embaralha da esquerda para a direita e termina no novo', async () => {
  const { scrambleFrame, SCRAMBLE_GLYPHS } = await import('../src/utils/motion.js');
  const zero = () => 0; // "aleatório" fixo: sempre o primeiro símbolo
  assert.equal(scrambleFrame('Projetos', 'Projects', 0, zero), 'Projetos');
  assert.equal(scrambleFrame('Projetos', 'Projects', 1.3, zero), 'Projects');
  // tamanhos diferentes: o resultado final tem o tamanho do novo
  assert.equal(scrambleFrame('Habilidades', 'Skills', 2, zero), 'Skills');
  // no meio: o começo já resolvido, depois símbolos, o fim ainda antigo
  const mid = scrambleFrame('aaaaaaaaaa', 'bbbbbbbbbb', 0.5, zero);
  assert.equal(mid.length, 10);
  assert.equal(mid[0], 'b');
  assert.ok(mid.includes(SCRAMBLE_GLYPHS[0]));
  assert.equal(mid.at(-1), 'a');
  // espaços continuam espaços (o título não "pula" de largura no meio)
  assert.equal(scrambleFrame('a b', 'c d', 0.3, zero)[1], ' ');
});

test('flipPlan: separa cards que se moveram, que entraram e que ficaram parados', async () => {
  const { flipPlan } = await import('../src/utils/motion.js');
  const before = new Map([['a', { left: 0, top: 0 }], ['b', { left: 300, top: 0 }], ['c', { left: 600, top: 0 }]]);
  const after = new Map([['a', { left: 0, top: 0 }], ['c', { left: 300, top: 0 }], ['d', { left: 600, top: 0 }]]);
  assert.deepEqual(flipPlan(before, after), {
    moved: [{ key: 'c', dx: 300, dy: 0 }],
    entered: ['d']
  });
  // diferenças abaixo de 1px são ruído de arredondamento, não movimento
  assert.deepEqual(flipPlan(new Map([['a', { left: 0.4, top: 0 }]]), new Map([['a', { left: 0, top: 0.6 }]])), { moved: [], entered: [] });
  // primeira renderização: nada animado
  assert.deepEqual(flipPlan(null, after), { moved: [], entered: [] });
});

test('waveDelay: cresce com a semana e o dia, e a onda inteira cabe em 500 ms', async () => {
  const { waveDelay } = await import('../src/utils/motion.js');
  assert.equal(waveDelay(0, 0), 0);
  assert.ok(waveDelay(1, 0) > waveDelay(0, 6));
  assert.ok(waveDelay(10, 3) > waveDelay(10, 2));
  // 6 meses ≈ 27 semanas: a última célula sai em até 500 ms
  assert.ok(waveDelay(26, 6) <= 500);
  assert.equal(waveDelay(500, 6), 500);
});
