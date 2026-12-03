import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TIMELINE } from '../src/config/timeline.js';
import { getCaseStudy } from '../src/config/caseStudies.js';

const LOCALIZED = ['role', 'period', 'text'];

test('trajetória do mais recente ao mais antigo, com Audac, FIAP e Prime Printers', () => {
  assert.deepEqual(TIMELINE.map((item) => item.id), ['audac-operator', 'fiap', 'audac-apprentice', 'prime-printers']);
  assert.deepEqual(TIMELINE.filter((item) => item.current).map((item) => item.id), ['audac-operator', 'fiap']);
});

test('todo texto tem pt e en não vazios', () => {
  for (const item of TIMELINE) {
    assert.ok(item.org.trim() && item.place.trim(), item.id);
    assert.ok(['work', 'study'].includes(item.kind), item.id);
    for (const key of LOCALIZED) {
      for (const lang of ['pt', 'en']) {
        assert.ok(item[key]?.[lang]?.trim(), `${item.id}.${key}.${lang}`);
      }
    }
  }
});

test('locais das experiências seguem o currículo', () => {
  const place = Object.fromEntries(TIMELINE.map((item) => [item.id, item.place]));
  assert.equal(place['audac-operator'], 'Poá, SP');
  assert.equal(place['audac-apprentice'], 'Poá, SP');
  assert.equal(place['prime-printers'], 'Suzano, SP');
  assert.equal(place.fiap, 'São Paulo, SP');
});

test('sem cargo de gestão inventado, sem nota da pesquisa e sem aviso de autoria', () => {
  // Pedidos do Higor no currículo: apoio a colegas sem soar como cargo, só
  // "avaliação negativa" (sem a escala) e nada de "feito por mim".
  const FORBIDDEN = /refer[êe]ncia|l[íi]der|leader|supervis|mentor|0 a 6|0[–-]6|feito por mim|built by me|projeto em grupo|team project/i;
  for (const item of TIMELINE) {
    assert.doesNotMatch(JSON.stringify(item), FORBIDDEN, item.id);
  }
});

test('links internos apontam para estudos de caso que existem', () => {
  for (const item of TIMELINE) {
    for (const link of item.links ?? []) {
      assert.ok(getCaseStudy(link.slug), `${item.id}: ${link.slug}`);
      assert.ok(link.label.trim());
    }
  }
});
