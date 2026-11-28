import { test } from 'node:test';
import assert from 'node:assert/strict';
import { translations } from '../src/config/translations.js';

// O site mostra o nome da chave (ex.: "cv.label") quando falta a tradução:
// estes testes garantem que os dois idiomas andam juntos.

test('pt e en têm exatamente as mesmas chaves', () => {
  const pt = Object.keys(translations.pt);
  const en = Object.keys(translations.en);
  assert.deepEqual(pt.filter((key) => !(key in translations.en)), [], 'faltam em en');
  assert.deepEqual(en.filter((key) => !(key in translations.pt)), [], 'faltam em pt');
  assert.ok(pt.length > 0);
});

test('nenhuma tradução vazia', () => {
  for (const language of ['pt', 'en']) {
    const empty = Object.entries(translations[language])
      .filter(([, value]) => typeof value !== 'string' || !value.trim())
      .map(([key]) => key);
    assert.deepEqual(empty, [], `vazias em ${language}`);
  }
});

test('só existem os idiomas pt e en', () => {
  assert.deepEqual(Object.keys(translations).sort(), ['en', 'pt']);
});
