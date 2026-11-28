import { useState, useEffect } from 'react';
import { FEATURED_PROJECTS, GITHUB_USERNAME } from '../config';

const formatRepoName = (name) => (
  name
    .split(/[-_]/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
);

const repoNameFromUrl = (url) => url?.split('/').filter(Boolean).pop()?.toLowerCase();

// Repos que já aparecem nos destaques curados não se repetem na grade.
const CURATED_REPOS = new Set(
  FEATURED_PROJECTS.map((project) => repoNameFromUrl(project.github)).filter(Boolean)
);

const hasHomepage = (repo) => Boolean(repo.homepage && repo.homepage.trim());

export const useGitHubData = () => {
  const [data, setData] = useState({
    repos: [],
    stats: { publicRepos: 0, liveProjects: 0 },
    loading: true,
    error: null
  });

  useEffect(() => {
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

        if (!isMounted) return;
        setData({
          repos: gridRepos,
          stats: {
            publicRepos: userData.public_repos || ownRepos.length,
            liveProjects: ownRepos.filter(hasHomepage).length
          },
          loading: false,
          error: null
        });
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
