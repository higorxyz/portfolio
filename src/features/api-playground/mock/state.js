// Estado inicial da simulação: usuário demo, categorias padrão e algumas
// transações no mês corrente e no anterior (relativas a `now`), para o
// resumo ter números desde o primeiro acesso.

export const DEMO_USER = {
  id: '8f3c2a1e-4b7d-4c19-9a6e-2d5f0b8c7e41',
  email: 'demo@cleverbudget.dev',
  password: 'Demo@123',
  firstName: 'Ana',
  lastName: 'Souza'
};

const CATEGORIES = [
  { id: 1, name: 'Salário', icon: '💼', color: '#22c55e', kind: 3, segment: 'Renda' },
  { id: 2, name: 'Alimentação', icon: '🛒', color: '#f97316', kind: 0, segment: 'Essenciais' },
  { id: 3, name: 'Transporte', icon: '🚌', color: '#3b82f6', kind: 0, segment: 'Essenciais' },
  { id: 4, name: 'Moradia', icon: '🏠', color: '#a855f7', kind: 0, segment: 'Essenciais' },
  { id: 5, name: 'Lazer', icon: '🎬', color: '#ec4899', kind: 1, segment: 'Estilo de vida' },
  { id: 6, name: 'Investimentos', icon: '📈', color: '#14b8a6', kind: 4, segment: 'Patrimônio' }
];

// [dias atrás, tipo (1 receita, 2 despesa), valor, categoria, descrição]
const TRANSACTIONS = [
  [13, 1, 5200, 1, 'Salário de {mês}'],
  [12, 2, 1800, 4, 'Aluguel do apartamento'],
  [9, 2, 412.35, 2, 'Mercado do mês'],
  [6, 2, 38.9, 3, 'Uber para a faculdade'],
  [4, 2, 64, 5, 'Cinema com amigos'],
  [3, 2, 500, 6, 'Aporte no Tesouro Selic'],
  [44, 1, 5200, 1, 'Salário de {mês}'],
  [40, 2, 389.7, 2, 'Mercado do mês']
];

// "{mês}" vira o nome do mês da própria data, para a descrição não ficar
// presa no mês em que o seed foi escrito.
const monthName = (date) => date.toLocaleString('pt-BR', { month: 'long', timeZone: 'UTC' });

const daysBefore = (now, days) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

export const createInitialState = (now) => {
  const categoriesCreatedAt = daysBefore(now, 90).toISOString();
  const categories = CATEGORIES.map((category) => ({
    ...category,
    isDefault: true,
    createdAt: categoriesCreatedAt,
    tags: []
  }));

  const transactions = TRANSACTIONS.map(([days, type, amount, categoryId, description], index) => {
    const when = daysBefore(now, days);
    const date = when.toISOString();
    const text = description.replace('{mês}', monthName(when));
    return { id: index + 1, type, amount, categoryId, description: text, date, createdAt: date };
  });

  return {
    user: { ...DEMO_USER },
    categories,
    transactions,
    nextTransactionId: transactions.length + 1,
    issuedTokens: new Set()
  };
};
