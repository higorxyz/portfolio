import { test } from 'node:test';
import assert from 'node:assert/strict';
import { primaryRepoLink, repoTopics, visibleRepoStats } from '../src/utils/repo.js';

const repo = (extra = {}) => ({
  title: 'Registradora',
  language: 'Python',
  tech: ['Python', 'cli', 'fiap'],
  github: 'https://github.com/higorxyz/registradora',
  demo: null,
  stars: 0,
  forks: 0,
  watchers: 0,
  ...extra
});

test('primaryRepoLink: site quando há deploy, senão o código', () => {
  assert.deepEqual(primaryRepoLink(repo()), { href: 'https://github.com/higorxyz/registradora', kind: 'code' });
  assert.deepEqual(
    primaryRepoLink(repo({ demo: 'https://telaviva.vercel.app' })),
    { href: 'https://telaviva.vercel.app', kind: 'site' }
  );
});

test('repoTopics não repete a linguagem e ignora vazios', () => {
  assert.deepEqual(repoTopics(repo()), ['cli', 'fiap']);
  assert.deepEqual(repoTopics(repo({ tech: ['TypeScript', 'typescript', 'nextjs', ''], language: 'TypeScript' })), ['nextjs']);
  assert.deepEqual(repoTopics(repo({ tech: undefined })), []);
});

test('visibleRepoStats só mostra estrelas e forks acima de zero (watchers nunca)', () => {
  assert.deepEqual(visibleRepoStats(repo()), []);
  assert.deepEqual(visibleRepoStats(repo({ stars: 2, forks: 0, watchers: 9 })), [{ key: 'stars', value: 2 }]);
  assert.deepEqual(visibleRepoStats(repo({ stars: 1, forks: 3 })), [{ key: 'stars', value: 1 }, { key: 'forks', value: 3 }]);
});
