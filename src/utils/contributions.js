// Grade de contribuições (sem React): testada em tests/contributions.test.mjs.

/**
 * Últimos 6 meses: o ano inteiro mostrava meio ano de quadrados vazios ao lado
 * do total, o que conta a história errada.
 */
export const GRAPH_WEEKS = 26;

const CELL_GAP = 3;
const LABELS_WIDTH = 40; // coluna Seg/Qua/Sex + espaço até a grade
const MIN_CELL = 11;
const MAX_CELL = 22;

/**
 * Tamanho da célula para a largura disponível: no desktop a grade de 6 meses
 * ocupa o card em vez de ficar num canto; no celular fica no mínimo e rola.
 */
export const cellSizeFor = (availableWidth, weeks = GRAPH_WEEKS) => {
  const fit = Math.floor((availableWidth - LABELS_WIDTH) / weeks) - CELL_GAP;
  return Math.min(MAX_CELL, Math.max(MIN_CELL, fit));
};

/** Soma as contribuições dos dias exibidos. */
export const sumCounts = (days) => days.reduce((total, day) => total + day.count, 0);

export const buildTimeline = (map, locale, { weeks: weekCount = GRAPH_WEEKS, today: now = new Date() } = {}) => {
  const weeks = [];
  const months = [];
  const days = [];

  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const endDate = new Date(today);
  const endDay = endDate.getDay();
  const adjustedEnd = new Date(endDate);
  adjustedEnd.setDate(endDate.getDate() + (6 - endDay));

  const startDate = new Date(adjustedEnd);
  startDate.setDate(adjustedEnd.getDate() - ((weekCount * 7) - 1));

  const current = new Date(startDate);
  let previousMonth = null;
  let lastLabelWeek = -1;

  for (let weekIndex = 0; weekIndex < weekCount; weekIndex += 1) {
    const week = [];

    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const dateKey = current.toISOString().split('T')[0];
      const dateClone = new Date(current);
      const count = map.get(dateKey) || 0;

      week.push({
        date: dateClone,
        dateKey,
        count,
        weekIndex,
        dayIndex
      });

      days.push({
        date: dateClone,
        count
      });

      if (dayIndex === 0) {
        const month = dateClone.getMonth();
        const shouldRenderLabel =
          weekIndex === 0 || (month !== previousMonth && weekIndex - lastLabelWeek >= 2);

        if (shouldRenderLabel) {
          months.push({
            label: dateClone
              .toLocaleString(locale, { month: 'short' })
              .replace('.', ''),
            weekIndex
          });
          lastLabelWeek = weekIndex;
        }

        previousMonth = month;
      }

      current.setDate(current.getDate() + 1);
    }

    weeks.push(week);
  }

  return { weeks, months, days };
};
