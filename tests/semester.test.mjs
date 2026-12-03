import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fiapSemester, semesterOrdinal, withSemester } from '../src/utils/semester.js';
import { SITE_TITLE } from '../src/config/constants.js';

const at = (iso) => new Date(`${iso}T12:00:00Z`);

test('fiapSemester: fev–jul é o 1º semestre do ano, ago–jan é o 2º (início em fev/2024)', () => {
  assert.equal(fiapSemester(at('2024-02-10')), 1);
  assert.equal(fiapSemester(at('2024-07-31')), 1);
  assert.equal(fiapSemester(at('2024-08-01')), 2);
  assert.equal(fiapSemester(at('2026-12-03')), 6);
  // Janeiro ainda conta como o semestre que acabou em dezembro.
  assert.equal(fiapSemester(at('2027-01-20')), 6);
  assert.equal(fiapSemester(at('2027-02-01')), 7);
  assert.equal(fiapSemester(at('2027-08-15')), 8);
});

test('fiapSemester fica entre 1 e 8', () => {
  assert.equal(fiapSemester(at('2023-06-01')), 1);
  assert.equal(fiapSemester(at('2029-03-01')), 8);
});

test('semesterOrdinal em pt e en', () => {
  assert.equal(semesterOrdinal(6, 'pt'), '6º');
  assert.equal(semesterOrdinal(1, 'en'), '1st');
  assert.equal(semesterOrdinal(2, 'en'), '2nd');
  assert.equal(semesterOrdinal(3, 'en'), '3rd');
  assert.equal(semesterOrdinal(7, 'en'), '7th');
});

test('withSemester troca {semester} pelo ordinal do semestre atual', () => {
  const date = at('2027-03-01');
  assert.equal(withSemester('{semester} semestre na FIAP', 'pt', date), '7º semestre na FIAP');
  assert.equal(withSemester('{semester} semester at FIAP', 'en', date), '7th semester at FIAP');
  assert.equal(withSemester('sem marcador', 'pt', date), 'sem marcador');
});

test('textos com semestre usam o marcador, não um número fixo', async () => {
  const { translations } = await import('../src/config/translations.js');
  const { TIMELINE } = await import('../src/config/timeline.js');
  for (const lang of ['pt', 'en']) {
    assert.match(translations[lang]['hero.nowText'], /\{semester\}/);
    assert.match(TIMELINE.find((item) => item.id === 'fiap').text[lang], /\{semester\}/);
  }
});

test('SITE_TITLE é o mesmo <title> do index.html', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.equal(html.match(/<title>([^<]*)<\/title>/)[1], SITE_TITLE);
});
