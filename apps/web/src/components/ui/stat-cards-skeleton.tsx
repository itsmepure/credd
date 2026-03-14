export interface StatCardsSkeletonProps {
  count?: number;
}

export function StatCardsSkeleton({ count = 4 }: StatCardsSkeletonProps) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-card border border-border bg-surface-1 p-5"
        >
          <div className="h-4 w-20 animate-pulse rounded bg-surface-2" />
          <div className="mt-2 h-8 w-16 animate-pulse rounded bg-surface-2" />
        </div>
      ))}
    </section>
  );
}
