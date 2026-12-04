import { useMemo, useState, useCallback } from 'react';
import { REPO_DESCRIPTIONS_PT, repoTitle } from '../config/repoDescriptions';

// No celular os cards empilham em uma coluna — 6 de uma vez deixam a página
// longa demais, então começa com 3 e o "Ver mais" carrega o resto.
const getPageSize = () => (
  typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches ? 3 : 6
);

export const useProjectFilters = (projects = []) => {
  const [filterTech, setFilterTech] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [pageSize] = useState(getPageSize);
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const allTechs = useMemo(() => (
    ['all', ...new Set(projects.flatMap((project) => project.tech || []))]
  ), [projects]);

  const filteredProjects = useMemo(() => {
    let filtered = projects || [];

    if (filterTech !== 'all') {
      filtered = filtered.filter((project) => project.tech && project.tech.includes(filterTech));
    }

    if (searchTerm && searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter((project) => {
        const { name, title, tech = [], description = '' } = project;
        const matchName = name && name.toLowerCase().includes(search);
        const matchTitle = [title, repoTitle(project, 'pt'), repoTitle(project, 'en')]
          .some((value) => value && value.toLowerCase().includes(search));
        const matchTech = tech.some((item) => item && item.toLowerCase().includes(search));
        // Busca nas duas línguas: a descrição do GitHub (inglês) e a tradução do site.
        const ptDescription = REPO_DESCRIPTIONS_PT[(project.repoName || '').toLowerCase()] || '';
        const matchDesc = description.toLowerCase().includes(search) || ptDescription.toLowerCase().includes(search);
        return matchName || matchTitle || matchTech || matchDesc;
      });
    }

    return filtered;
  }, [projects, filterTech, searchTerm]);

  // Reseta contagem visível quando filtros mudam
  const handleSetFilterTech = useCallback((tech) => {
    setFilterTech(tech);
    setVisibleCount(pageSize);
  }, [pageSize]);

  const handleSetSearchTerm = useCallback((term) => {
    setSearchTerm(term);
    setVisibleCount(pageSize);
  }, [pageSize]);

  const showMore = useCallback(() => {
    setVisibleCount((prev) => prev + pageSize);
  }, [pageSize]);

  const visibleProjects = useMemo(
    () => filteredProjects.slice(0, visibleCount),
    [filteredProjects, visibleCount]
  );

  return {
    filterTech,
    setFilterTech: handleSetFilterTech,
    searchTerm,
    setSearchTerm: handleSetSearchTerm,
    filteredProjects: visibleProjects,
    totalFiltered: filteredProjects.length,
    hasMore: visibleCount < filteredProjects.length,
    showMore,
    allTechs
  };
};
