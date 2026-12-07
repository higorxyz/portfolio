// Placeholders de carregamento com a mesma forma dos componentes reais
// (cards de canto rounded-lg, etiquetas de canto reto). Pulso simples, sem
// degradê, e só com movimento liberado. Quem decide quando aparecem é o
// useSkeletonGate (só depois de 200 ms, por pelo menos 400 ms).
export const Skeleton = ({ className = '' }) => (
  <div className={`motion-safe:animate-pulse rounded bg-bg-surface-hover ${className}`} />
);

export const ProjectCardSkeleton = ({ className = '' }) => (
  <div className={`flex flex-col border border-line bg-bg-surface rounded-lg p-5 ${className}`} aria-hidden="true">
    <div className="flex items-center justify-between mb-4">
      <Skeleton className="w-20 h-3" />
      <Skeleton className="w-12 h-5" />
    </div>
    <Skeleton className="w-2/3 h-6 mb-3" />
    <div className="space-y-2 mb-4">
      <Skeleton className="w-full h-3" />
      <Skeleton className="w-5/6 h-3" />
    </div>
    <div className="flex gap-1.5 mb-4">
      <Skeleton className="w-16 h-5" />
      <Skeleton className="w-14 h-5" />
    </div>
    <div className="mt-auto flex justify-between pt-3 border-t border-line">
      <Skeleton className="w-16 h-4" />
      <Skeleton className="w-20 h-4" />
    </div>
  </div>
);

export const StatCardSkeleton = ({ className = '' }) => (
  <div className={`p-4 sm:p-6 md:p-8 ${className}`} aria-hidden="true">
    <Skeleton className="w-16 h-8 sm:h-9 mb-2" />
    <Skeleton className="w-24 h-3" />
  </div>
);
