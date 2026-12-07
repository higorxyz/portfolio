import { useEffect, useMemo, useRef, useState } from 'react';
import { useContributions } from '../../hooks/useContributions';
import { useTheme } from '../../hooks/useTheme';
import { useLanguage } from '../../hooks/useLanguage';
import { useInView } from '../../hooks/useInView';
import { useSkeletonGate } from '../../hooks/useSkeletonGate';
import { buildTimeline, cellSizeFor, sumCounts } from '../../utils/contributions';
import { waveDelay } from '../../utils/motion';
import { Skeleton } from '../ui';

const LEGEND_CELL = 13;
const CELL_GAP = 3;
const MONTH_LABEL_HEIGHT = 18;
const SIDE_LABEL_WIDTH = 28;
const LABEL_GAP = 12;
// Maior atraso da onda (waveDelay, até 500 ms) + transição de cada quadradinho (400 ms).
const WAVE_SETTLE_MS = 1000;

/**
 * Grade de semanas que entra em onda quando aparece na tela (index.css,
 * "Gráfico de contribuições em onda"). Componente próprio porque só monta
 * depois que os dados chegam: assim o observador já nasce com o elemento.
 */
const WaveGrid = ({ children }) => {
  const [ref, inView] = useInView({ threshold: 0.2 });
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (!inView) return undefined;
    const id = window.setTimeout(() => setSettled(true), WAVE_SETTLE_MS);
    return () => window.clearTimeout(id);
  }, [inView]);

  return (
    <div ref={ref} className={`flex gap-[3px] ${settled ? '' : 'graph-wave'} ${inView ? 'is-in' : ''}`}>
      {children}
    </div>
  );
};

const calculateCurrentStreak = (days) => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  let streak = 0;

  for (let index = days.length - 1; index >= 0; index -= 1) {
    const day = days[index];
    if (day.date > now) {
      continue;
    }

    if (day.count > 0) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
};

const calculateLongestStreak = (days) => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  let current = 0;
  let longest = 0;

  days.forEach((day) => {
    if (day.date > now) {
      return;
    }

    if (day.count > 0) {
      current += 1;
      longest = Math.max(longest, current);
    } else {
      current = 0;
    }
  });

  return longest;
};

export const ContributionGraph = ({ username = 'higorxyz' }) => {
  const { theme } = useTheme();
  const { t, language } = useLanguage();
  const { map, loading } = useContributions(username);
  const contributionMap = useMemo(() => map || new Map(), [map]);
  // Enquanto carrega, a grade vazia do mesmo período serve de skeleton (mesma
  // geometria, quadradinhos parados); ela só aparece se a carga demorar.
  const phase = useSkeletonGate(loading);
  const ready = phase === 'content';
  const failed = ready && map === null;
  // No celular o gráfico rola na horizontal: abre já no fim (meses recentes),
  // não em novembro do ano passado.
  const scrollRef = useRef(null);
  // A célula acompanha a largura do card (ver cellSizeFor).
  const [CELL_SIZE, setCellSize] = useState(13);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    const update = () => setCellSize(cellSizeFor(el.clientWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [failed]);
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [ready, failed]);

  const isDarkMode = theme === 'dark';
  const locale = language === 'en' ? 'en-US' : 'pt-BR';

  const timeline = useMemo(
    () => buildTimeline(contributionMap, locale),
    [contributionMap, locale]
  );

  // Total do período exibido (6 meses), não do ano: bate com o que a grade mostra.
  const totalContributions = useMemo(() => sumCounts(timeline.days), [timeline.days]);

  const currentStreak = useMemo(
    () => calculateCurrentStreak(timeline.days),
    [timeline.days]
  );

  const longestStreak = useMemo(
    () => calculateLongestStreak(timeline.days),
    [timeline.days]
  );

  const dayLabels = language === 'en'
    ? ['Mon', 'Wed', 'Fri']
    : ['Seg', 'Qua', 'Sex'];

  const dayLabelIndexes = [1, 3, 5];

  const getContributionColors = (count) => {
    const darkPalette = [
      { max: 0, bg: '#162232', border: '#22334a' },
      { max: 2, bg: '#542d1f', border: '#783c27' },
      { max: 5, bg: '#9a4220', border: '#be5326' },
      { max: 8, bg: '#e05925', border: '#f66a31' },
      { max: Infinity, bg: '#ff7b42', border: '#ffa57a' }
    ];

    const lightPalette = [
      { max: 0, bg: '#eef2f7', border: '#d8e0ea' },
      { max: 2, bg: '#ffeede', border: '#ffd8c2' },
      { max: 5, bg: '#ffc7a8', border: '#ffaa80' },
      { max: 8, bg: '#ffa175', border: '#ff8350' },
      { max: Infinity, bg: '#f97316', border: '#ea580c' }
    ];

    const palette = isDarkMode ? darkPalette : lightPalette;
    return palette.find((tone) => count <= tone.max) || palette[palette.length - 1];
  };

  const legendSteps = [0, 2, 5, 8, 12];
  const emptyTone = getContributionColors(0);

  const formatStreak = (value, kind) => {
    if (language === 'en') {
      const dayWord = value === 1 ? 'day' : 'days';
      return `${kind === 'current' ? 'Current streak' : 'Longest streak'}: ${value} ${dayWord}`;
    }

    const dayWord = value === 1 ? 'dia' : 'dias';
    return `${kind === 'current' ? 'Sequência atual' : 'Maior sequência'}: ${value} ${dayWord}`;
  };

  const header = (
    <div className="w-full flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 border-b border-line pb-4">
      <div>
        <p className="font-mono text-xs text-accent-signal-text mb-1">{t('contributions.label')}</p>
        <h3 className="text-base sm:text-lg font-semibold text-text-primary">{t('contributions.heading')}</h3>
      </div>
      <span className="font-mono text-[11px] sm:text-xs text-text-secondary">github.com/{username}</span>
    </div>
  );

  // Sem dados não há o que desenhar: uma grade zerada diria "0 contribuições".
  if (failed) {
    return (
      <div className="rounded-lg p-4 sm:p-5 border bg-bg-surface border-line">
        <div className="flex flex-col gap-2">
          {header}
          <p className="text-sm text-text-secondary pt-2">
            {t('contributions.error')}{' '}
            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-signal-text underline underline-offset-2 hover:no-underline"
            >
              {t('contributions.errorLink')}
            </a>
          </p>
        </div>
      </div>
    );
  }

  const graphWidth = timeline.weeks.length
    ? (timeline.weeks.length * (CELL_SIZE + CELL_GAP)) - CELL_GAP
    : 0;
  const gridHeight = (CELL_SIZE * 7) + (CELL_GAP * 6);
  const totalContentWidth = graphWidth + SIDE_LABEL_WIDTH + LABEL_GAP;
  // Tudo alinhado à esquerda, como o resto das seções (antes ficava
  // centralizado numa largura fixa e desalinhava o cabeçalho).
  const infoWidthStyle = { width: '100%' };
  const graphRowStyle = graphWidth ? { width: totalContentWidth } : { width: '100%' };

  const contributionsLabelSingular = t('contributions.contribution');
  const contributionsLabelPlural = t('contributions.contributions');

  const totalFormatted = totalContributions.toLocaleString(locale);

  return (
    <div className="rounded-lg p-4 sm:p-5 border bg-bg-surface border-line" aria-busy={!ready}>
      <div className="flex flex-col gap-2">
        {header}
        {!ready && <span className="sr-only">{t('contributions.loading')}</span>}
        <div
          className={`w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm sm:text-base ${
          'text-text-secondary'
        }`}
          style={infoWidthStyle}
        >
          {ready ? (
            <>
              <span className="font-medium text-text-primary">
                {totalFormatted} {t('contributions.title')}
              </span>
              <div className="flex flex-wrap items-center sm:justify-end gap-x-3 gap-y-1 text-xs sm:text-sm text-text-secondary">
                {/* "Sequência atual: 0 dias" depõe contra: só aparece quando há sequência. */}
                {currentStreak > 0 && <span>{formatStreak(currentStreak, 'current')}</span>}
                <span>{formatStreak(longestStreak, 'longest')}</span>
              </div>
            </>
          ) : (
            <div className={`flex w-full flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${phase === 'wait' ? 'invisible' : ''}`} aria-hidden="true">
              <Skeleton className="w-56 h-4 sm:h-5" />
              <Skeleton className="w-36 h-3 sm:h-4" />
            </div>
          )}
        </div>

        <div ref={scrollRef} className="w-full overflow-x-auto contribution-graph-scroll">
          <div className="min-w-max">
            <div className="flex gap-3" style={graphRowStyle}>
              <div
                className="relative"
                style={{ width: SIDE_LABEL_WIDTH, height: gridHeight + MONTH_LABEL_HEIGHT }}
              >
                {dayLabelIndexes.map((dayIndex, idx) => {
                  const top = (dayIndex * (CELL_SIZE + CELL_GAP)) + (CELL_SIZE / 2) + MONTH_LABEL_HEIGHT;
                  return (
                    <span
                      key={dayIndex}
                      className={`absolute left-0 -translate-y-1/2 text-[11px] ${
                        'text-text-secondary'
                      }`}
                      style={{ top }}
                    >
                      {dayLabels[idx]}
                    </span>
                  );
                })}
              </div>

              <div
                className="relative"
                style={{ width: graphWidth, paddingTop: MONTH_LABEL_HEIGHT }}
              >
                <div
                  className="absolute top-0 left-0 right-0"
                  style={{ height: MONTH_LABEL_HEIGHT }}
                >
                  {timeline.months.map((month) => (
                    <span
                      key={`${month.label}-${month.weekIndex}`}
                      className={`absolute text-[11px] ${
                        'text-text-secondary'
                      }`}
                      style={{ left: month.weekIndex * (CELL_SIZE + CELL_GAP) }}
                    >
                      {month.label}
                    </span>
                  ))}
                </div>

                {ready ? (
                  <WaveGrid>
                    {timeline.weeks.map((week, weekIndex) => (
                      <div key={week[0].dateKey} className="flex flex-col gap-[3px]">
                        {week.map((day, dayIndex) => {
                          const { bg, border } = getContributionColors(day.count);
                          const dateLabel = day.date.toLocaleDateString(locale, {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          });

                          const contributionLabel = day.count === 1
                            ? contributionsLabelSingular
                            : contributionsLabelPlural;

                          return (
                            <div
                              key={day.dateKey}
                              className="graph-cell rounded-[2px] transition-transform duration-150 ease-out hover:scale-110"
                              style={{
                                '--wave': `${waveDelay(weekIndex, dayIndex)}ms`,
                                width: CELL_SIZE,
                                height: CELL_SIZE,
                                backgroundColor: bg,
                                border: `1px solid ${border}`
                              }}
                              title={`${dateLabel}: ${day.count} ${contributionLabel}`}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </WaveGrid>
                ) : (
                  <div className={`flex gap-[3px] ${phase === 'wait' ? 'invisible' : ''}`} aria-hidden="true">
                    {timeline.weeks.map((week) => (
                      <div key={week[0].dateKey} className="flex flex-col gap-[3px]">
                        {week.map((day) => (
                          <div
                            key={day.dateKey}
                            className="rounded-[2px]"
                            style={{
                              width: CELL_SIZE,
                              height: CELL_SIZE,
                              backgroundColor: emptyTone.bg,
                              border: `1px solid ${emptyTone.border}`
                            }}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div
          className={`w-full flex items-center justify-end gap-1 text-[11px] ${
          'text-text-secondary'
        }`}
          style={infoWidthStyle}
        >
          <span>{t('contributions.less')}</span>
          {legendSteps.map((step) => {
            const { bg, border } = getContributionColors(step);
            return (
              <span
                key={step}
                className="rounded-[2px]"
                style={{
                  width: LEGEND_CELL,
                  height: LEGEND_CELL,
                  backgroundColor: bg,
                  border: `1px solid ${border}`
                }}
              />
            );
          })}
          <span>{t('contributions.more')}</span>
        </div>
      </div>
    </div>
  );
};