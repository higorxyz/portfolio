import { useLanguage } from '../../hooks/useLanguage';
import { useContributions } from '../../hooks/useContributions';
import { StatCardSkeleton } from '../ui';
import { fiapSemester, semesterOrdinal } from '../../utils/semester';

// Elemento-assinatura do site: os dados vêm ao vivo da API do GitHub
// (via /api/github-stats), então o visual assume isso — um painel de
// status/monitoramento em vez de cards genéricos de "conquista".
// Métricas escolhidas pelo que dizem sobre ritmo de trabalho (repos,
// contribuições, deploys) em vez de stars/forks, que num perfil de
// estudante ficam perto de zero e passam a mensagem errada.
export const StatsSection = ({ stats, loading, error, username = 'higorxyz' }) => {
  const { t, language } = useLanguage();
  const contributions = useContributions(username);
  const locale = language === 'en' ? 'en-US' : 'pt-BR';

  // Os números aparecem já no valor final (sem contar a partir de zero):
  // quem rola rápido não pega um valor errado no meio da animação.
  const contributionsValue = contributions.loading
    ? '…'
    : contributions.total === null
      ? '—'
      : contributions.total.toLocaleString(locale);

  const metrics = [
    { value: error ? '—' : stats.publicRepos, label: t('stats.projects') },
    { value: contributionsValue, label: t('stats.contributions') },
    { value: error ? '—' : stats.liveProjects, label: t('stats.live') },
    // Semestre calculado pela data: verificável, ao contrário de "2+ anos de
    // experiência", que seria comparado com a Trajetória.
    { value: semesterOrdinal(fiapSemester(), language), label: t('stats.semester') },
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

          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y divide-line lg:divide-y-0 lg:divide-x">
            {loading
              ? [...Array(4)].map((_, index) => <StatCardSkeleton key={index} />)
              : metrics.map(({ value, label, suffix = '' }) => (
                  <div key={label} className="p-4 sm:p-6 md:p-8">
                    <div className="font-mono text-2xl sm:text-3xl md:text-4xl font-bold text-text-primary mb-1">
                      {value}
                      {suffix}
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
