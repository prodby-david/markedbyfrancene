import { Skeleton } from '../../../../shared/ui/Skeleton';

export function ServicesCatalogSkeleton() {
  return (
    <section
      aria-label="Loading service packages"
      aria-busy="true"
      className="overflow-hidden rounded-lg border border-border-warm/70 bg-cream"
    >
      <div className="border-b border-border-warm/60 bg-cream px-4 py-2.5 sm:px-5">
        <Skeleton className="h-3.5 w-28" />
      </div>
      <div className="divide-y divide-border-warm/70">
        {Array.from({ length: 4 }, (_, index) => (
          <article key={index} className="px-4 py-5 sm:px-5">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-6">
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Skeleton className="h-5 w-44" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <Skeleton className="h-3.5 w-full max-w-xl" />
                <Skeleton className="h-3.5 w-3/4 max-w-md" />
                <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-border-warm/70 pt-3.5 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-6 w-20" />
                  </div>
                  <div className="space-y-1.5">
                    <Skeleton className="h-3 w-14" />
                    <Skeleton className="h-5 w-16" />
                  </div>
                  <div className="space-y-1.5">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-5 w-16" />
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Skeleton className="h-10 w-10 sm:h-8 sm:w-8" />
                <Skeleton className="h-10 w-10 sm:h-8 sm:w-8" />
                <Skeleton className="h-10 w-16 sm:h-8" />
                <Skeleton className="h-10 w-16 sm:h-8" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-border-warm/70 pt-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-24" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
