import { cn } from '../lib/cn';
import type {
  PortalPageHeaderSkeletonProps,
  StatStripSkeletonProps,
} from '../types/ui.types';
import { Skeleton } from './Skeleton';

const STAT_GRID_COLUMN_CLASSES: Record<2 | 3 | 4, string> = {
  2: 'grid-cols-2',
  3: 'grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-2 lg:grid-cols-4',
};

export function PortalPageHeaderSkeleton({
  hasDescription = true,
  actionCount = 0,
}: PortalPageHeaderSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-3 border-b border-border-warm/80 pb-5 md:flex-row md:items-end md:justify-between"
    >
      <div className="min-w-0 space-y-2">
        <Skeleton className="h-7 w-48 sm:w-56" />
        {hasDescription && (
          <Skeleton className="h-4 w-72 max-w-full sm:w-96" />
        )}
      </div>
      {actionCount > 0 && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {Array.from({ length: actionCount }, (_, index) => (
            <Skeleton key={index} className="h-10 w-32 sm:h-9" />
          ))}
        </div>
      )}
    </div>
  );
}

export function StatStripSkeleton({
  columns = 4,
  showHint = true,
}: StatStripSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-lg border border-border-warm/70 bg-cream"
    >
      <div className={cn('grid', STAT_GRID_COLUMN_CLASSES[columns])}>
        {Array.from({ length: columns }, (_, index) => (
          <div
            key={index}
            className={cn(
              'min-w-0 px-4 py-4 sm:px-5',
              columns > 2 &&
                index < 2 &&
                'border-b border-border-warm/60 lg:border-b-0',
              index % 2 === 0 &&
                index < columns - 1 &&
                'border-r border-border-warm/60 lg:border-r-0',
              index < columns - 1 && 'lg:border-r lg:border-border-warm/60',
            )}
          >
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="mt-2 h-8 w-16" />
            {showHint && <Skeleton className="mt-2 h-3.5 w-28" />}
          </div>
        ))}
      </div>
    </div>
  );
}
