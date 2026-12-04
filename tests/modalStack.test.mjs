import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createModalStack } from '../src/hooks/modalStack.js';

test('só o modal de cima é o topo; fechar o de cima devolve o topo ao de baixo', () => {
  const stack = createModalStack();
  const project = stack.push();
  assert.equal(stack.isTop(project), true);

  const readme = stack.push();
  assert.equal(stack.isTop(readme), true);
  assert.equal(stack.isTop(project), false);

  stack.remove(readme);
  assert.equal(stack.isTop(project), true);
});

test('remover fora de ordem não quebra a pilha', () => {
  const stack = createModalStack();
  const a = stack.push();
  const b = stack.push();
  stack.remove(a);
  assert.equal(stack.isTop(b), true);
  stack.remove(b);
  assert.equal(stack.isTop(b), false);
  stack.remove(b); // remover duas vezes é inofensivo
});
