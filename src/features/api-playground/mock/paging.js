// PagedResult<T> (CleverBudget.Core/Common/PagedResult.cs), serializado em
// camelCase. PageSize limitado a 100 como em PaginationParams.MaxPageSize.

const MAX_PAGE_SIZE = 100;

const toInt = (value, fallback) => {
  const number = Number.parseInt(value, 10);
  return Number.isFinite(number) ? number : fallback;
};

export const paginate = (items, rawPage, rawPageSize, defaultPageSize) => {
  const page = Math.max(1, toInt(rawPage, 1));
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, toInt(rawPageSize, defaultPageSize)));
  const totalCount = items.length;
  const totalPages = Math.ceil(totalCount / pageSize);
  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    page,
    pageSize,
    totalCount,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages
  };
};
