import { Skeleton } from '../../../../shared/ui/Skeleton';

export function NextAppointmentDossierSkeleton() {
  return (
    <section
      aria-label="Loading next appointment"
      aria-busy="true"
      className="flex h-full flex-col overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm bg-sand/40 px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <Skeleton className="h-3.5 w-24" />
      </div>

      <div className="flex flex-1 flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3.5 w-56 max-w-full" />
            <Skeleton className="h-3.5 w-64 max-w-full" />
          </div>
          <Skeleton className="h-9 w-full" />
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-md bg-sand/45 p-4 md:w-64 md:shrink-0">
          <div className="space-y-1.5">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-3 w-24" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-10 w-full sm:h-8" />
            <Skeleton className="h-10 w-full sm:h-8" />
          </div>
        </div>
      </div>
    </section>
  );
}
