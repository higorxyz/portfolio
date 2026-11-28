import { useState, useEffect } from 'react';
import { CASE_STUDIES, GITHUB_USERNAME, repoNameFromUrl } from '../config';

const formatRepoName = (name) => (
  name
    .split(/[-_]/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
);

// Repos que já aparecem nos destaques curados não se repetem na grade.
const CURATED_REPOS = new Set(
  CASE_STUDIES.map((study) => repoNameFromUrl(study.github)).filter(Boolean)
);

const hasHomepage = (repo) => Boolean(repo.homepage && repo.homepage.trim());

// Resultado guardado no módulo: voltar de uma página de projeto para a home
// não refaz a requisição nem mostra os skeletons de novo.
let cachedData = null;

export const useGitHubData = () => {
  const [data, setData] = useState(() => cachedData ?? {
    repos: [],
    stats: { publicRepos: 0, liveProjects: 0 },
    loading: true,
    error: null
  });

  useEffect(() => {
    if (cachedData) return undefined;
    let isMounted = true;

    const fetchGitHubData = async () => {
      try {
        // Passa por /api/github-stats, que roda no servidor da Vercel e
        // cacheia — evita o limite de 60 req/hora por IP do GitHub.
        const response = await fetch('/api/github-stats');
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }

        const { user: userData, repos: reposData } = await response.json();

        const ownRepos = reposData.filter((repo) => !repo.fork && !repo.archived);

        const gridRepos = ownRepos
          // Repo de README do perfil (mesmo nome do usuário) não é projeto.
          .filter((repo) => repo.name.toLowerCase() !== GITHUB_USERNAME.toLowerCase())
          .filter((repo) => !CURATED_REPOS.has(repo.name.toLowerCase()))
          .map((repo) => ({
            title: formatRepoName(repo.name),
            description: repo.description || '',
            tech: [repo.language, ...(repo.topics || []).slice(0, 3)].filter(Boolean),
            link: hasHomepage(repo) ? repo.homepage : repo.html_url,
            github: repo.html_url,
            demo: hasHomepage(repo) ? repo.homepage : null,
            status: hasHomepage(repo) ? 'live' : 'repo',
            stars: repo.stargazers_count,
            forks: repo.forks_count,
            watchers: repo.watchers_count,
            language: repo.language,
            createdAt: repo.created_at,
            updatedAt: repo.updated_at,
            repoName: repo.name
          }))
          // Com deploy primeiro, depois os mais recentes.
          .sort((a, b) => {
            if (a.status !== b.status) return a.status === 'live' ? -1 : 1;
            return new Date(b.updatedAt) - new Date(a.updatedAt);
          });

        cachedData = {
          repos: gridRepos,
          stats: {
            publicRepos: userData.public_repos || ownRepos.length,
            liveProjects: ownRepos.filter(hasHomepage).length
          },
          loading: false,
          error: null
        };
        if (!isMounted) return;
        setData(cachedData);
      } catch (error) {
        console.error('Erro ao buscar dados do GitHub:', error);
        if (!isMounted) return;
        setData((prev) => ({ ...prev, loading: false, error: 'github.error' }));
      }
    };

    fetchGitHubData();
    return () => {
      isMounted = false;
    };
  }, []);

  return data;
};
