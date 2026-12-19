import { ClipboardList } from 'lucide-react';
import { formatDurationMinutes, formatPhpFromCentavos } from '../../../../shared/lib/currency';
import {
  formatManilaShortDay,
  formatManilaStartTime,
} from '../../../../shared/lib/datetime';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import { Skeleton } from '../../../../shared/ui/Skeleton';
import type { BookSummaryPanelProps } from '../../types/clientFeature.types';

export function BookSummaryPanel({
  service,
  isLoading = false,
  selectedDate,
  selectedSlotUtc,
  estimate,
  estimatedOneWayFareCentavos,
}: BookSummaryPanelProps) {
  const estimatedRoundTripCentavos =
    estimatedOneWayFareCentavos !== null && estimatedOneWayFareCentavos > 0
      ? estimatedOneWayFareCentavos * 2
      : null;
  return (
    <aside
      aria-label="Booking estimate summary"
      className="overflow-hidden rounded-lg border border-border-warm bg-cream lg:sticky lg:top-20"
    >
      <div className="border-b border-border-warm bg-sand/40 px-4 py-3">
        <h2 className="font-sans text-sm font-semibold text-espresso">
          Estimated summary
        </h2>
        <p className="text-xs text-taupe">
          Totals are confirmed on the server when you submit.
        </p>
      </div>

      {isLoading ? (
        <div aria-busy="true" className="space-y-4 p-4">
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3.5 w-44" />
          </div>
          <div className="space-y-2 border-t border-border-warm pt-3">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3.5 w-16" />
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-border-warm pt-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-20" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-3.5 w-16" />
            </div>
          </div>
          <div className="space-y-1.5 border-t border-border-warm pt-3">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
          </div>
        </div>
      ) : !service ? (
        <PortalEmptyState
          compact
          framed={false}
          icon={<ClipboardList className="h-4 w-4" aria-hidden="true" />}
          title="No service selected yet"
          description="Select a makeup package to preview rates, deposit, and session duration."
        />
      ) : (
        <div className="min-w-0 space-y-4 p-4 text-xs tabular-nums">
          <div className="space-y-1">
            <p className="break-words text-sm font-semibold text-espresso">
              {service.name}
            </p>
            <p className="text-taupe">
              Home / on-location service,{' '}
              {formatDurationMinutes(estimate.totalDurationMinutes)}
            </p>
            {selectedDate && selectedSlotUtc && (
              <p className="font-medium text-rosewood">
                {formatManilaShortDay(selectedDate)} at{' '}
                {formatManilaStartTime(selectedSlotUtc)}
              </p>
            )}
          </div>

          <dl className="space-y-1.5 border-t border-border-warm pt-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-taupe">
              <dt className="min-w-0">Base service</dt>
              <dd className="shrink-0 font-medium text-espresso">
                {formatPhpFromCentavos(estimate.baseCentavos)}
              </dd>
            </div>
            {estimate.addonsCentavos > 0 && (
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-taupe">
                <dt className="min-w-0">Selected add-ons</dt>
                <dd className="shrink-0 font-medium text-espresso">
                  {formatPhpFromCentavos(estimate.addonsCentavos)}
                </dd>
              </div>
            )}
            {estimatedRoundTripCentavos !== null && (
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-taupe">
                <dt className="min-w-0">Est. round-trip travel</dt>
                <dd className="shrink-0 font-medium text-espresso">
                  {formatPhpFromCentavos(estimatedRoundTripCentavos)}
                </dd>
              </div>
            )}
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 border-t border-border-warm pt-2 text-sm font-semibold text-espresso">
              <dt className="min-w-0">Estimated total</dt>
              <dd className="shrink-0">
                {formatPhpFromCentavos(estimate.estimatedTotalCentavos)}
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-rosewood">
              <dt className="min-w-0">Required 50% deposit</dt>
              <dd className="shrink-0 font-semibold">
                {formatPhpFromCentavos(estimate.requiredDepositCentavos)}
              </dd>
            </div>
          </dl>
          <p className="border-t border-border-warm pt-3 text-[11px] font-normal leading-[1.45] text-taupe">
            Round-trip transportation fee (one-way fare × 2) is included in your estimated total and 50% deposit, and confirmed by Francene before your session.
          </p>
        </div>
      )}
    </aside>
  );
}
