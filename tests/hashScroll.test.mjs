import { test } from 'node:test';
import assert from 'node:assert/strict';
import { safeHashId } from '../src/hooks/useHashScroll.js';

test('safeHashId decodifica hash normal e com acento', () => {
  assert.equal(safeHashId('#contato'), 'contato');
  assert.equal(safeHashId('#se%C3%A7%C3%A3o'), 'seção');
});

test('safeHashId não lança com hash malformado ("#%")', () => {
  assert.equal(safeHashId('#%'), '%');
  assert.equal(safeHashId('#%E0%A4%A'), '%E0%A4%A');
});
