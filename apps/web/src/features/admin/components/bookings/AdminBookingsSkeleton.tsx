import { Skeleton } from '../../../../shared/ui/Skeleton';

export function AdminBookingsTableBodySkeleton() {
  return (
    <div aria-label="Loading bookings" aria-busy="true">
      <div className="hidden lg:block">
        <div className="grid grid-cols-12 gap-4 border-b border-border-warm/60 bg-cream px-5 py-3">
          <Skeleton className="col-span-3 h-3 w-14" />
          <Skeleton className="col-span-3 h-3 w-16" />
          <Skeleton className="col-span-2 h-3 w-16" />
          <Skeleton className="col-span-2 ml-auto h-3 w-14" />
          <Skeleton className="col-span-1 h-3 w-12" />
          <Skeleton className="col-span-1 ml-auto h-3 w-12" />
        </div>
        <div className="divide-y divide-border-warm/70">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="grid grid-cols-12 items-center gap-4 px-5 py-3.5"
            >
              <div className="col-span-3 flex items-center gap-3">
                <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <div className="col-span-3 space-y-1.5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-44" />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-20" />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Skeleton className="ml-auto h-4 w-16" />
                <Skeleton className="ml-auto h-3 w-14" />
              </div>
              <div className="col-span-1">
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <div className="col-span-1 flex justify-end">
                <Skeleton className="h-8 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <ul className="divide-y divide-border-warm/70 lg:hidden">
        {Array.from({ length: 4 }, (_, index) => (
          <li key={index} className="space-y-3 px-4 py-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-3 w-48" />
            </div>
            <div className="flex items-center justify-between pt-1">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-9 w-16" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AdminBookingsSkeleton() {
  return (
    <section
      aria-label="Loading bookings"
      aria-busy="true"
      className="overflow-hidden rounded-lg border border-border-warm/70 bg-cream"
    >
      <div className="space-y-3.5 border-b border-border-warm/60 bg-cream px-4 py-4 sm:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-10 w-full max-w-md" />
          <Skeleton className="h-3.5 w-36" />
        </div>
        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-9 w-28 shrink-0 rounded-full" />
          ))}
        </div>
      </div>

      <AdminBookingsTableBodySkeleton />
    </section>
  );
}
