import { Skeleton } from '../../../../shared/ui/Skeleton';

export function AdminScheduleSkeleton() {
  return (
    <div aria-busy="true" className="space-y-7">
      <div className="overflow-hidden rounded-lg border border-border-warm/70 bg-cream">
        <div className="border-b border-border-warm/60 px-4 py-3.5 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Skeleton className="h-8 w-8" />
                <Skeleton className="h-8 w-8" />
                <Skeleton className="h-7 w-44" />
              </div>
              <Skeleton className="h-3.5 w-52" />
            </div>
            <Skeleton className="h-9 w-48" />
          </div>
        </div>

        <div className="p-3 sm:p-5">
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 lg:gap-2">
            {Array.from({ length: 7 }, (_, index) => (
              <Skeleton key={index} className="mx-auto h-3.5 w-8" />
            ))}
          </div>
          <div className="mt-2 grid grid-cols-7 gap-1 sm:gap-1.5 lg:gap-2">
            {Array.from({ length: 35 }, (_, index) => (
              <Skeleton
                key={index}
                className="h-14 w-full sm:h-22 lg:h-24"
              />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-warm/60 bg-sand/25 px-4 py-3 sm:px-5">
          <div className="flex flex-wrap items-center gap-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-4 w-20" />
            ))}
          </div>
          <Skeleton className="h-3.5 w-48" />
        </div>
      </div>
    </div>
  );
}
