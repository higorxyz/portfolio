// Catálogo exibido no playground: os 6 endpoints simulados, com rótulos,
// exemplos e os 3 passos do roteiro guiado (login → criar → resumo).

export const ENDPOINTS = [
  {
    id: 'login',
    group: 'auth',
    method: 'POST',
    path: '/api/v2/auth/login',
    auth: false,
    step: 1,
    label: { pt: 'Login', en: 'Login' },
    description: {
      pt: 'Troca e-mail e senha por um token JWT. A conta demo já vem preenchida.',
      en: 'Exchanges email and password for a JWT. The demo account is prefilled.'
    },
    exampleBody: { email: 'demo@cleverbudget.dev', password: 'Demo@123' }
  },
  {
    id: 'categories',
    group: 'categories',
    method: 'GET',
    path: '/api/v2/categories',
    auth: true,
    label: { pt: 'Listar categorias', en: 'List categories' },
    description: {
      pt: 'Categorias do usuário, paginadas e ordenadas por nome.',
      en: 'The user’s categories, paginated and sorted by name.'
    },
    query: [
      { name: 'page', example: '1' },
      { name: 'pageSize', example: '20' }
    ]
  },
  {
    id: 'transactions-list',
    group: 'transactions',
    method: 'GET',
    path: '/api/v2/transactions',
    auth: true,
    label: { pt: 'Listar transações', en: 'List transactions' },
    description: {
      pt: 'Paginação, ordenação e filtros por tipo (1 receita, 2 despesa), categoria e texto.',
      en: 'Paging, sorting and filters by type (1 income, 2 expense), category and text.'
    },
    query: [
      { name: 'page', example: '1' },
      { name: 'pageSize', example: '10' },
      { name: 'type', example: '' },
      { name: 'categoryId', example: '' },
      { name: 'q', example: '' }
    ]
  },
  {
    id: 'transactions-create',
    group: 'transactions',
    method: 'POST',
    path: '/api/v2/transactions',
    auth: true,
    step: 2,
    label: { pt: 'Criar transação', en: 'Create transaction' },
    description: {
      pt: 'Valida com as regras do FluentValidation. Tente amount 0 ou uma data no futuro.',
      en: 'Validated with the FluentValidation rules. Try amount 0 or a future date.'
    },
    // A data é preenchida com a de hoje no momento em que o endpoint é selecionado.
    exampleBody: { amount: 89.9, type: 2, description: 'Mercado da semana', categoryId: 2, date: null }
  },
  {
    id: 'transactions-delete',
    group: 'transactions',
    method: 'DELETE',
    path: '/api/v2/transactions/{id}',
    auth: true,
    label: { pt: 'Apagar transação', en: 'Delete transaction' },
    description: {
      pt: 'Remove pelo id. Apagar duas vezes devolve 404.',
      en: 'Removes by id. Deleting twice returns 404.'
    },
    pathParams: [{ name: 'id', example: '9' }]
  },
  {
    id: 'summary',
    group: 'reports',
    method: 'GET',
    path: '/api/v2/reports/summary',
    auth: true,
    step: 3,
    label: { pt: 'Resumo financeiro', en: 'Financial summary' },
    description: {
      pt: 'Receitas, despesas, saldo e variação contra o período anterior.',
      en: 'Income, expenses, balance and change versus the previous period.'
    },
    query: [
      { name: 'startDate', example: '' },
      { name: 'endDate', example: '' }
    ]
  }
];

export const GROUP_LABELS = {
  auth: { pt: 'Autenticação', en: 'Auth' },
  categories: { pt: 'Categorias', en: 'Categories' },
  transactions: { pt: 'Transações', en: 'Transactions' },
  reports: { pt: 'Relatórios', en: 'Reports' }
};

/** Corpo de exemplo pronto para o editor (data = agora onde for null). */
export const exampleBodyText = (endpoint, now = new Date()) => {
  if (!endpoint.exampleBody) return '';
  const body = { ...endpoint.exampleBody };
  // Momento atual (sem milissegundos): uma hora fixa como 12:00 UTC ficaria
  // "depois de agora" pela manhã e a transação não entraria no resumo.
  if ('date' in body && body.date === null) body.date = now.toISOString().replace(/\.\d{3}Z$/, 'Z');
  return JSON.stringify(body, null, 2);
};
