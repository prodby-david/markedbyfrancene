import { Skeleton } from '../../../../shared/ui/Skeleton';
import type { BookingDossierSkeletonProps } from '../../types/clientFeature.types';

export function BookingDossierSkeleton({
  showDetailRouteLink = false,
}: BookingDossierSkeletonProps) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading booking dossier"
      className="divide-y divide-border-warm"
    >
      <div className="space-y-3 pb-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 space-y-2">
            <Skeleton className="h-6 w-52 max-w-full" />
            <Skeleton className="h-4 w-28" />
          </div>
          <Skeleton className="h-6 w-28 rounded-full" />
        </div>

        <div className="space-y-2 rounded-md bg-sand/50 p-3.5">
          <Skeleton className="h-3.5 w-60 max-w-full" />
          <Skeleton className="h-3.5 w-72 max-w-full" />
        </div>

        {showDetailRouteLink && <Skeleton className="h-8 w-44" />}
      </div>

      <div className="space-y-2.5 py-5">
        <Skeleton className="h-4 w-28" />
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3.5 w-16" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-3.5 w-14" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-border-warm pt-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-3.5 w-16" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-3.5 w-16" />
          </div>
        </div>
      </div>

      <div className="space-y-3 py-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-8 w-36" />
        </div>
        <div className="space-y-2 rounded-md bg-sand/50 p-3.5">
          <Skeleton className="h-3.5 w-44 max-w-full" />
          <Skeleton className="h-3 w-36 max-w-full" />
        </div>
      </div>

      <div className="space-y-3 py-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Skeleton className="h-4 w-52 max-w-full" />
          <Skeleton className="h-8 w-36" />
        </div>
        <Skeleton className="h-14 w-full" />
      </div>

      <div className="space-y-3 py-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-8 w-32" />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
      </div>
    </div>
  );
}
