import { json } from '../http.js';
import { bindQuery } from '../binding.js';

// GET /api/v2/reports/summary — ReportService.GetSummaryAsync → SummaryReportDto.
// Valores monetários arredondados em centavos para imitar o decimal do C#.

const DAY_MS = 24 * 60 * 60 * 1000;
const round2 = (value) => Math.round(value * 100) / 100;

const pct = (current, previous) => {
  if (previous === 0) return current === 0 ? 0 : 100;
  return round2(((current - previous) / Math.abs(previous)) * 100);
};

// DateTime.AddMonths(-1): mesmo dia no mês anterior, limitado ao último dia.
const minusOneMonth = (date) => {
  const result = new Date(date);
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() - 1);
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result;
};

const totals = (transactions) => ({
  income: round2(transactions.filter((t) => t.type === 1).reduce((sum, t) => sum + t.amount, 0)),
  expenses: round2(transactions.filter((t) => t.type === 2).reduce((sum, t) => sum + t.amount, 0))
});

export const registerReportRoutes = (router) => {
  router.defineRoute('GET', '/api/v2/reports/summary', ({ state, query, path, now }) => {
    const bound = bindQuery(query, { startDate: 'DateTime', endDate: 'DateTime' }, path);
    if (!bound.ok) return bound.response;
    let end = bound.values.endDate ?? now;
    let start = bound.values.startDate ?? minusOneMonth(end);
    if (start > end) [start, end] = [end, start];
    if (end - start <= 0) end = new Date(start.getTime() + DAY_MS);

    const periodMs = end - start;
    const previousStart = new Date(start.getTime() - periodMs);
    const inRange = state.transactions.filter((t) => {
      const date = new Date(t.date);
      return date >= previousStart && date <= end;
    });
    const current = inRange.filter((t) => new Date(t.date) >= start);
    const previous = inRange.filter((t) => new Date(t.date) < start);

    const currentTotals = totals(current);
    const before = totals(previous);
    const balance = round2(currentTotals.income - currentTotals.expenses);
    const previousBalance = round2(before.income - before.expenses);
    const days = periodMs / DAY_MS;

    return json(200, {
      totalIncome: currentTotals.income,
      totalExpenses: currentTotals.expenses,
      balance,
      transactionCount: current.length,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      incomeChangePercentage: pct(currentTotals.income, before.income),
      expenseChangePercentage: pct(currentTotals.expenses, before.expenses),
      balanceChangePercentage: pct(balance, previousBalance),
      averageDailySpend: round2(currentTotals.expenses / Math.max(1, days)),
      savingsRatePercentage: currentTotals.income > 0 ? round2((balance / currentTotals.income) * 100) : 0
    });
  });
};
