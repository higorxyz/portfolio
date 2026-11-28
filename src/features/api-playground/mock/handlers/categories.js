import { json } from '../http.js';
import { paginate } from '../paging.js';
import { bindQuery } from '../binding.js';

// GET /api/v2/categories — CategoriesController.GetAll:
// PagedResult<CategoryResponseDto>, pageSize padrão 20, ordem por nome asc.
export const toCategoryResponse = (category) => ({
  id: category.id,
  name: category.name,
  icon: category.icon,
  color: category.color,
  isDefault: category.isDefault,
  createdAt: category.createdAt,
  kind: category.kind,
  segment: category.segment,
  tags: category.tags,
  usage: null
});

export const registerCategoryRoutes = (router) => {
  router.defineRoute('GET', '/api/v2/categories', ({ state, query, path }) => {
    const bound = bindQuery(query, { page: 'int', pageSize: 'int' }, path);
    if (!bound.ok) return bound.response;
    const desc = String(query.sortOrder || 'asc').toLowerCase() === 'desc';
    const sorted = [...state.categories].sort((a, b) =>
      desc ? b.name.localeCompare(a.name, 'pt-BR') : a.name.localeCompare(b.name, 'pt-BR')
    );
    const result = paginate(sorted.map(toCategoryResponse), bound.values.page, bound.values.pageSize, 20);
    return json(200, result);
  });
};
