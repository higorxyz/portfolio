// Semestre atual na FIAP, calculado pela data em vez de escrito à mão.
// Curso de 8 semestres, começou em fevereiro de 2024 (conclusão em dez/2027).
// Fevereiro a julho é o 1º semestre do ano; agosto a janeiro, o 2º
// (janeiro ainda conta como o semestre que terminou em dezembro).

const START_YEAR = 2024;
const TOTAL_SEMESTERS = 8;
// São Paulo é UTC-3 o ano todo: desloca para não virar o mês antes da hora.
const SAO_PAULO_OFFSET_MS = -3 * 60 * 60 * 1000;

export const fiapSemester = (date = new Date()) => {
  const local = new Date(date.getTime() + SAO_PAULO_OFFSET_MS);
  let year = local.getUTCFullYear();
  const month = local.getUTCMonth(); // 0 = janeiro
  let half;
  if (month === 0) {
    year -= 1;
    half = 2;
  } else {
    half = month <= 6 ? 1 : 2;
  }
  const semester = (year - START_YEAR) * 2 + half;
  return Math.min(TOTAL_SEMESTERS, Math.max(1, semester));
};

const EN_SUFFIX = { 1: 'st', 2: 'nd', 3: 'rd' };

export const semesterOrdinal = (n, language) =>
  language === 'en' ? `${n}${EN_SUFFIX[n] ?? 'th'}` : `${n}º`;

/** Troca o marcador {semester} pelo ordinal do semestre atual. */
export const withSemester = (text, language, date = new Date()) =>
  text.replace('{semester}', semesterOrdinal(fiapSemester(date), language));
