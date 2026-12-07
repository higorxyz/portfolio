import { useEffect, useState } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { useContributions } from '../../hooks/useContributions';
import { useSkeletonGate } from '../../hooks/useSkeletonGate';
import { readStatsCache, writeStatsCache } from '../../utils/statsCache';
import { RollingNumber } from '../common/RollingNumber';
import { Skeleton, StatCardSkeleton } from '../ui';

// Elemento-assinatura do site: os dados vêm ao vivo da API do GitHub
// (via /api/github-stats), então o visual assume isso — um painel de
// status/monitoramento em vez de cards genéricos de "conquista".
// Métricas escolhidas pelo que dizem sobre ritmo de trabalho (repos,
// contribuições, deploys) em vez de stars/forks, que num perfil de
// estudante ficam perto de zero e passam a mensagem errada.
//
// Quem já visitou vê na hora os números da última visita (localStorage) e,
// quando os ao vivo chegam, só os dígitos que mudaram rolam até o valor novo.
// Sem cache, o skeleton só aparece se a carga demorar (useSkeletonGate).

/** undefined: ainda sem valor; null: falhou; número: pronto. */
const MetricValue = ({ value, locale, phase }) => {
  if (value === undefined) {
    return (
      <Skeleton
        className={`inline-block align-middle w-16 h-[0.8em] ${phase === 'wait' ? 'invisible' : ''}`}
      />
    );
  }
  if (value === null) return '—';
  return <RollingNumber value={value.toLocaleString(locale)} />;
};

export const StatsSection = ({ stats, loading, error, username = 'higorxyz' }) => {
  const { t, language } = useLanguage();
  const contributions = useContributions(username);
  const locale = language === 'en' ? 'en-US' : 'pt-BR';
  const [cached] = useState(readStatsCache);

  // Guarda os números ao vivo para a próxima visita.
  useEffect(() => {
    const values = {};
    if (!loading && !error) {
      values.publicRepos = stats.publicRepos;
      values.liveProjects = stats.liveProjects;
    }
    if (!contributions.loading && contributions.total !== null) {
      values.contributions = contributions.total;
    }
    if (Object.keys(values).length) writeStatsCache(values);
  }, [loading, error, stats.publicRepos, stats.liveProjects, contributions.loading, contributions.total]);

  const gridPhase = useSkeletonGate(loading && !cached);
  const contributionsPhase = useSkeletonGate(
    contributions.loading && cached?.contributions === undefined
  );

  const fromGitHub = (key) => {
    if (error) return null;
    return loading ? cached?.[key] : stats[key];
  };

  const metrics = [
    { key: 'repos', value: fromGitHub('publicRepos'), label: t('stats.projects'), phase: 'skeleton' },
    {
      key: 'contributions',
      value: contributions.loading ? cached?.contributions : contributions.total,
      label: t('stats.contributions'),
      phase: contributionsPhase,
    },
    { key: 'live', value: fromGitHub('liveProjects'), label: t('stats.live'), phase: 'skeleton' },
  ];

  return (
    <section className="py-10 sm:py-16 lg:py-20 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="border border-line rounded-lg overflow-hidden bg-bg-surface">
          <div className="flex items-center gap-2 px-4 sm:px-6 py-3 border-b border-line font-mono text-xs sm:text-sm text-text-secondary">
            <span
              className="w-2 h-2 rounded-full bg-accent-trace animate-pulse-signal"
              aria-hidden="true"
            />
            <span>{t('stats.liveLabel')}</span>
            <span className="ml-auto hidden sm:inline">github.com/{username}</span>
          </div>

          {/* Só números que vêm do GitHub, como diz o cabeçalho do painel (o semestre
              já aparece no hero e na Trajetória). */}
          <div className="grid sm:grid-cols-3 divide-y divide-line sm:divide-y-0 sm:divide-x">
            {gridPhase !== 'content'
              ? [...Array(3)].map((_, index) => (
                  <StatCardSkeleton key={index} className={gridPhase === 'wait' ? 'invisible' : ''} />
                ))
              : metrics.map(({ key, value, label, phase }) => (
                  <div key={key} className="p-4 sm:p-6 md:p-8">
                    <div className="font-mono text-2xl sm:text-3xl md:text-4xl font-bold text-text-primary mb-1">
                      <MetricValue value={value} locale={locale} phase={phase} />
                    </div>
                    <p className="text-text-secondary text-xs sm:text-sm">{label}</p>
                  </div>
                ))}
          </div>
        </div>
      </div>
    </section>
  );
};
