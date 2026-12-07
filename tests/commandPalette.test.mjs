import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterCommands,
  isPaletteShortcut,
  moveActive,
  normalizeSearch,
} from '../src/features/command-palette/commands.js';

const commands = [
  { id: 'sobre', group: 'sections', label: 'Sobre', keywords: 'about' },
  { id: 'trajetoria', group: 'sections', label: 'Trajetória', keywords: 'journey' },
  { id: 'projetos', group: 'sections', label: 'Projetos', keywords: 'projects' },
  { id: 'alertasp', group: 'projects', label: 'AlertaSP', keywords: '.NET LLM' },
  { id: 'theme', group: 'actions', label: 'Mudar para tema claro', keywords: 'theme light' },
  { id: 'cv', group: 'actions', label: 'Abrir currículo', keywords: 'cv resume pdf' },
];

const ids = (list) => list.map((command) => command.id);

test('busca ignora acento e caixa', () => {
  assert.equal(normalizeSearch('  Trajetória '), 'trajetoria');
  assert.deepEqual(ids(filterCommands(commands, 'trajetoria')), ['trajetoria']);
  assert.deepEqual(ids(filterCommands(commands, 'CURRÍCULO')), ['cv']);
});

test('busca vazia devolve tudo na ordem original', () => {
  assert.deepEqual(ids(filterCommands(commands, '   ')), ids(commands));
});

test('procura também nas palavras-chave e exige todos os termos', () => {
  assert.deepEqual(ids(filterCommands(commands, 'resume')), ['cv']);
  assert.deepEqual(ids(filterCommands(commands, 'tema claro')), ['theme']);
  assert.deepEqual(ids(filterCommands(commands, 'tema escuro')), []);
});

test('quem começa com o termo vem primeiro', () => {
  // "a" aparece em vários; AlertaSP e "Abrir currículo" começam com ele.
  assert.deepEqual(ids(filterCommands(commands, 'a')).slice(0, 2), ['alertasp', 'cv']);
  // palavra do rótulo que começa com o termo vem antes de termo no meio
  const pair = [
    { id: 'meio', label: 'Sistema' },
    { id: 'palavra', label: 'Mudar tema' },
  ];
  assert.deepEqual(ids(filterCommands(pair, 'tema')), ['palavra', 'meio']);
});

test('atalho: Ctrl+K ou ⌘K, sem Alt nem Shift', () => {
  assert.equal(isPaletteShortcut({ key: 'k', ctrlKey: true }), true);
  assert.equal(isPaletteShortcut({ key: 'K', metaKey: true }), true);
  assert.equal(isPaletteShortcut({ key: 'k' }), false);
  assert.equal(isPaletteShortcut({ key: 'k', ctrlKey: true, altKey: true }), false);
  assert.equal(isPaletteShortcut({ key: 'k', ctrlKey: true, shiftKey: true }), false);
  assert.equal(isPaletteShortcut({ key: 'j', ctrlKey: true }), false);
});

test('setas andam pela lista e dão a volta', () => {
  assert.equal(moveActive(0, 1, 3), 1);
  assert.equal(moveActive(2, 1, 3), 0);
  assert.equal(moveActive(0, -1, 3), 2);
  assert.equal(moveActive(0, 1, 0), -1);
  assert.equal(moveActive(-1, 1, 3), 0);
});
