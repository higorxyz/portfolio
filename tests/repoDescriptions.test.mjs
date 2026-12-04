import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REPO_DESCRIPTIONS_PT, repoDescription } from '../src/config/repoDescriptions.js';

test('mapa de descrições em português: chaves em minúsculas e textos curtos', () => {
  for (const [name, text] of Object.entries(REPO_DESCRIPTIONS_PT)) {
    assert.equal(name, name.toLowerCase(), name);
    assert.ok(text.trim().length > 20 && text.length <= 160, `${name}: ${text.length}`);
    assert.doesNotMatch(text, /feito por mim|projeto em grupo/i, name);
  }
});

test('repoDescription usa o português na página em português e o GitHub no resto', () => {
  const project = { repoName: 'Registradora', description: 'Terminal cash register in Python.' };
  assert.equal(repoDescription(project, 'pt'), REPO_DESCRIPTIONS_PT.registradora);
  assert.equal(repoDescription(project, 'en'), 'Terminal cash register in Python.');
  // Repositório novo, sem tradução: cai no texto do GitHub.
  assert.equal(repoDescription({ repoName: 'novo-repo', description: 'New repo.' }, 'pt'), 'New repo.');
  assert.equal(repoDescription({ repoName: 'sem-nada', description: '' }, 'pt'), '');
});
