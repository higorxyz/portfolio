import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SKILL_PROOF } from '../src/config/skillProof.js';
import { getCaseStudy } from '../src/config/caseStudies.js';

test('cada linha "na prática" liga uma stack a estudos de caso que existem', () => {
  assert.ok(SKILL_PROOF.length >= 4);
  for (const item of SKILL_PROOF) {
    for (const lang of ['pt', 'en']) assert.ok(item.stack[lang]?.trim(), JSON.stringify(item));
    assert.ok(item.slugs.length > 0);
    for (const slug of item.slugs) assert.ok(getCaseStudy(slug), slug);
  }
});

test('as stacks citadas aparecem na lista de tecnologias do estudo de caso ligado', () => {
  // Evita afirmar, por exemplo, Firebase num projeto que não usa Firebase.
  for (const item of SKILL_PROOF) {
    for (const slug of item.slugs) {
      const tech = getCaseStudy(slug).tech.join(' ').toLowerCase();
      for (const keyword of item.mustMatch) {
        assert.ok(tech.includes(keyword.toLowerCase()), `${slug} não lista ${keyword}`);
      }
    }
  }
});
