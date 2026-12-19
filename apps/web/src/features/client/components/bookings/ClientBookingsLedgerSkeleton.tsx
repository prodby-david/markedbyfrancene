import { Skeleton } from '../../../../shared/ui/Skeleton';

export function ClientBookingsLedgerSkeleton() {
  return (
    <section
      aria-label="Loading bookings ledger"
      aria-busy="true"
      className="overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-border-warm bg-sand/40 px-5 py-3 sm:px-6">
        <Skeleton className="h-9 w-28" />
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-20" />
      </div>

      <div className="hidden xl:block">
        <div className="grid grid-cols-12 gap-4 border-b border-border-warm bg-sand/25 px-6 py-3">
          <Skeleton className="col-span-2 h-3.5 w-16" />
          <Skeleton className="col-span-3 h-3.5 w-28" />
          <Skeleton className="col-span-2 h-3.5 w-16" />
          <Skeleton className="col-span-2 ml-auto h-3.5 w-20" />
          <Skeleton className="col-span-2 h-3.5 w-14" />
          <Skeleton className="col-span-1 ml-auto h-3.5 w-12" />
        </div>
        <div className="divide-y divide-border-warm">
          {Array.from({ length: 4 }, (_, idx) => (
            <div
              key={idx}
              className="grid grid-cols-12 items-center gap-4 px-6 py-4"
            >
              <div className="col-span-2">
                <Skeleton className="h-3.5 w-20" />
              </div>
              <div className="col-span-3 space-y-1.5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-40" />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3 w-20" />
              </div>
              <div className="col-span-2 space-y-1.5 text-right">
                <Skeleton className="ml-auto h-3.5 w-16" />
                <Skeleton className="ml-auto h-3 w-14" />
              </div>
              <div className="col-span-2">
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <div className="col-span-1 flex justify-end">
                <Skeleton className="h-8 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <ul className="divide-y divide-border-warm xl:hidden">
        {Array.from({ length: 3 }, (_, idx) => (
          <li key={idx} className="space-y-2.5 px-5 py-4 sm:px-6">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-40" />
              </div>
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-48" />
            <div className="flex items-center justify-between gap-2 pt-1">
              <Skeleton className="h-3.5 w-36" />
              <Skeleton className="h-9 w-24" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
