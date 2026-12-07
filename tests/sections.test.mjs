import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SECTIONS, sectionNumber } from '../src/config/sections.js';
import { translations } from '../src/config/translations.js';

test('seções da home na ordem, numeradas de 00 a 05', () => {
  assert.deepEqual(SECTIONS.map((s) => s.id), ['home', 'sobre', 'trajetoria', 'projetos', 'skills', 'contato']);
  assert.deepEqual(SECTIONS.map((s) => s.number), ['00', '01', '02', '03', '04', '05']);
});

test('sectionNumber acha pelo id e devolve "" para id desconhecido', () => {
  assert.equal(sectionNumber('trajetoria'), '02');
  assert.equal(sectionNumber('contato'), '05');
  assert.equal(sectionNumber('xyz'), '');
});

test('toda seção tem rótulo traduzido em pt e en', () => {
  for (const { navKey } of SECTIONS) {
    for (const lang of ['pt', 'en']) {
      assert.ok(translations[lang][navKey]?.trim(), `${lang}.${navKey}`);
    }
  }
});

test('navPath: caminho do logo da navbar, em minúsculas e com hífen no lugar de espaço', async () => {
  const { navPath } = await import('../src/config/sections.js');
  assert.deepEqual(navPath([]), []);
  assert.deepEqual(navPath(['Projetos']), ['projetos']);
  assert.deepEqual(navPath(['Trajetória']), ['trajetória']);
  assert.deepEqual(navPath(['Projects', 'AlertaSP']), ['projects', 'alertasp']);
  assert.deepEqual(navPath(['Sobre mim', null, '']), ['sobre-mim']);
});
