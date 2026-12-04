// Regras dos cards e do modal de repositórios (sem React): testadas em
// tests/repo.test.mjs.

/** Link principal do card: o site quando há deploy, senão o código. */
export const primaryRepoLink = (project) =>
  project.demo
    ? { href: project.demo, kind: 'site' }
    : { href: project.github, kind: 'code' };

/** Tópicos do repositório sem repetir a linguagem (que já tem etiqueta própria). */
export const repoTopics = (project) => {
  const language = (project.language || '').toLowerCase();
  const seen = new Set([language]);
  return (project.tech || []).filter((tag) => {
    const key = (tag || '').toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

/**
 * Estrelas e forks só quando passam de zero: num perfil de estudante,
 * "0 / 0 / 0" diz mais contra do que a favor. Watchers nunca aparecem.
 */
export const visibleRepoStats = (project) =>
  [
    { key: 'stars', value: project.stars || 0 },
    { key: 'forks', value: project.forks || 0 }
  ].filter((stat) => stat.value > 0);
