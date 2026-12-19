import type { ReactNode } from 'react';
import { ClientBookingsOverviewSkeleton } from '../../features/client/components/bookings/ClientBookingsOverviewSkeleton';
import { PortalPageHeaderSkeleton } from '../ui/PortalSectionSkeletons';
import { Skeleton } from '../ui/Skeleton';

const ADMIN_RAIL_GROUP_SIZES = [2, 1] as const;
const CLIENT_RAIL_GROUP_SIZES = [2, 1, 1] as const;

interface PortalShellFrameSkeletonProps {
  rootClassName: string;
  screenReaderLabel: string;
  railGroupSizes: readonly number[];
  maxWidthClassName: string;
  mainPaddingClassName: string;
  utilityLeft: ReactNode;
  utilityRight: ReactNode;
  mainContent: ReactNode;
  bottomNavCount: number;
  bottomNavCompact?: boolean;
}

function PortalShellFrameSkeleton({
  rootClassName,
  screenReaderLabel,
  railGroupSizes,
  maxWidthClassName,
  mainPaddingClassName,
  utilityLeft,
  utilityRight,
  mainContent,
  bottomNavCount,
  bottomNavCompact = false,
}: PortalShellFrameSkeletonProps) {
  return (
    <div aria-busy="true" className={rootClassName}>
      <span className="sr-only">{screenReaderLabel}</span>

      <aside
        aria-hidden="true"
        className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-56 lg:flex-col lg:border-r lg:border-border-warm/60 lg:bg-cream"
      >
        <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-border-warm/60 px-3.5">
          <Skeleton className="h-9 w-9 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-2.5 w-16" />
          </div>
        </div>
        <div className="flex-1 space-y-5 overflow-hidden px-2.5 py-5">
          {railGroupSizes.map((count, groupIndex) => (
            <div key={groupIndex} className="space-y-1.5">
              <Skeleton className="mx-3 h-3 w-16" />
              <div className="space-y-1">
                {Array.from({ length: count }, (_, itemIndex) => (
                  <Skeleton key={itemIndex} className="h-9 w-full" />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-border-warm/60 p-3">
          <Skeleton className="h-9 w-full" />
        </div>
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-56">
        <header
          aria-hidden="true"
          className="sticky top-0 z-20 border-b border-border-warm/60 bg-cream/95"
        >
          <div
            className={`mx-auto flex h-16 w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 ${maxWidthClassName}`}
          >
            <div className="flex min-w-0 items-center gap-3">{utilityLeft}</div>
            <div className="flex shrink-0 items-center gap-2">{utilityRight}</div>
          </div>
        </header>

        <main
          className={`mx-auto w-full flex-1 px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-12 ${maxWidthClassName} ${mainPaddingClassName}`}
        >
          {mainContent}
        </main>
      </div>

      <div
        aria-hidden="true"
        className={
          bottomNavCompact
            ? 'fixed inset-x-0 bottom-0 z-30 border-t border-border-warm bg-cream/95 px-2 pb-[env(safe-area-inset-bottom)] lg:hidden'
            : 'fixed inset-x-0 bottom-0 z-30 border-t border-border-warm/80 bg-cream pb-[env(safe-area-inset-bottom)] lg:hidden'
        }
      >
        <div
          className={
            bottomNavCompact
              ? 'mx-auto grid max-w-lg grid-cols-3 gap-1 py-1.5'
              : 'grid grid-cols-4'
          }
        >
          {Array.from({ length: bottomNavCount }, (_, index) => (
            <div
              key={index}
              className={
                bottomNavCompact
                  ? 'flex min-h-11 flex-col items-center justify-center gap-1'
                  : 'flex min-h-16 flex-col items-center justify-center gap-1.5 px-1 py-1.5'
              }
            >
              <Skeleton
                className={bottomNavCompact ? 'h-4 w-4' : 'h-7 w-12 rounded-full'}
              />
              <Skeleton className="h-2.5 w-10" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ClientShellSkeleton() {
  return (
    <PortalShellFrameSkeleton
      rootClassName="min-h-screen bg-sand/35 text-espresso"
      screenReaderLabel="Loading client portal"
      railGroupSizes={CLIENT_RAIL_GROUP_SIZES}
      maxWidthClassName="max-w-[78rem]"
      mainPaddingClassName=""
      bottomNavCount={3}
      bottomNavCompact
      utilityLeft={
        <>
          <Skeleton className="hidden h-8 w-8 lg:block" />
          <Skeleton className="hidden h-4 w-28 lg:block" />
          <Skeleton className="h-8 w-8 shrink-0 rounded-lg lg:hidden" />
        </>
      }
      utilityRight={<Skeleton className="h-10 w-10 lg:hidden" />}
      mainContent={
        <div className="space-y-6">
          <PortalPageHeaderSkeleton actionCount={1} />
          <ClientBookingsOverviewSkeleton />
        </div>
      }
    />
  );
}

export function AdminShellSkeleton() {
  return (
    <PortalShellFrameSkeleton
      rootClassName="min-h-screen bg-sand/25 text-espresso"
      screenReaderLabel="Loading admin portal"
      railGroupSizes={ADMIN_RAIL_GROUP_SIZES}
      maxWidthClassName="max-w-[82rem]"
      mainPaddingClassName="lg:pt-7"
      bottomNavCount={4}
      utilityLeft={
        <>
          <Skeleton className="hidden h-8 w-8 lg:block" />
          <div className="hidden items-center gap-2 lg:flex">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-9 w-9 shrink-0 rounded-lg lg:hidden" />
        </>
      }
      utilityRight={
        <>
          <Skeleton className="h-10 w-10 sm:h-8 sm:w-32" />
          <Skeleton className="h-10 w-10 lg:hidden" />
        </>
      }
      mainContent={
        <div className="space-y-6">
          <PortalPageHeaderSkeleton actionCount={1} />
          <div className="overflow-hidden rounded-lg border border-border-warm/70 bg-cream">
            <div className="flex flex-wrap items-center gap-2 border-b border-border-warm/60 px-5 py-3.5">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-8 w-24 rounded-full" />
              ))}
            </div>
            <div className="divide-y divide-border-warm/60">
              {Array.from({ length: 5 }, (_, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-4 px-5 py-3.5"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-44" />
                    <Skeleton className="h-3.5 w-32" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="hidden h-8 w-20 sm:block" />
                </div>
              ))}
            </div>
          </div>
        </div>
      }
    />
  );
}
