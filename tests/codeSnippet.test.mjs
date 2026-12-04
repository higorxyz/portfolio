import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tokenizeCSharp, ABOUT_SNIPPET } from '../src/config/aboutSnippet.js';

test('tokenizeCSharp separa comentário, valores de enum e palavras-chave sem perder texto', () => {
  const line = '    SinkType.Database => PolicyDecision.Allow, // cifrado';
  const tokens = tokenizeCSharp(line);
  assert.equal(tokens.map((t) => t.text).join(''), line);
  assert.deepEqual(tokens.filter((t) => t.type !== 'plain').map((t) => [t.type, t.text]), [
    ['sink', 'SinkType.Database'],
    ['decision', 'PolicyDecision.Allow'],
    ['comment', '// cifrado']
  ]);
  const kw = tokenizeCSharp('private static PolicyDecision Evaluate() => sink switch');
  assert.deepEqual(kw.filter((t) => t.type === 'keyword').map((t) => t.text), ['private', 'static', 'switch']);
});

test('o trecho do Sobre é o código real do AlertaSP sobre o que vai para a IA', () => {
  assert.equal(ABOUT_SNIPPET.repo, 'higorxyz/AlertaSP');
  assert.match(ABOUT_SNIPPET.path, /SecurityPolicy\.cs$/);
  const code = ABOUT_SNIPPET.code;
  assert.match(code, /SinkType\.ExternalAiService/);
  assert.match(code, /PolicyDecision\.AllowSanitized/);
  assert.ok(code.split('\n').length <= 14, 'trecho curto');
});
