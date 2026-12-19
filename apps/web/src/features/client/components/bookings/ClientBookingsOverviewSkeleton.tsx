import { Skeleton } from '../../../../shared/ui/Skeleton';

export function ClientBookingsOverviewSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div className="grid grid-cols-1 items-stretch gap-6 2xl:grid-cols-12">
        <div className="min-w-0 2xl:col-span-12">
          <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border-warm bg-cream">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm bg-sand/40 px-5 py-3">
              <div className="flex items-center gap-2.5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <Skeleton className="h-4 w-24" />
            </div>
            <div className="grid flex-1 grid-cols-1 gap-5 p-5 md:grid-cols-12 md:items-center">
              <div className="space-y-2.5 md:col-span-8">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-56" />
                <Skeleton className="h-4 w-64 max-w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
              <div className="space-y-2.5 md:col-span-4">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-border-warm bg-cream">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm bg-sand/40 px-5 py-3 sm:px-6">
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-9 w-28" />
            ))}
          </div>
        </div>
        <div className="divide-y divide-border-warm">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 px-6 py-4"
            >
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3.5 w-32" />
              </div>
              <div className="flex items-center gap-3">
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-8 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
