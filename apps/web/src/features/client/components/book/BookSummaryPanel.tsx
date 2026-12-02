import { formatDurationMinutes, formatPhpFromCentavos } from '../../../../lib/currency';
import {
  formatManilaShortDay,
  formatManilaStartTime,
} from '../../../../lib/datetime';
import type { BookSummaryPanelProps } from '../../types/clientFeature.types';

export function BookSummaryPanel({
  service,
  selectedDate,
  selectedSlotUtc,
  estimate,
  couponCode,
}: BookSummaryPanelProps) {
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

      {!service ? (
        <p className="px-4 py-5 text-xs text-taupe">
          Select a service package to preview rates and duration.
        </p>
      ) : (
        <div className="space-y-4 p-4 text-xs tabular-nums">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-espresso">{service.name}</p>
            <p className="text-taupe">
              Home / on-location service,{' '}
              {formatDurationMinutes(estimate.totalDurationMinutes)}
            </p>
            {selectedDate && selectedSlotUtc && (
              <p className="font-medium text-rosewood">
                {formatManilaShortDay(selectedDate)} at{' '}
                {formatManilaStartTime(selectedSlotUtc)} PHT
              </p>
            )}
          </div>

          <dl className="space-y-1.5 border-t border-border-warm pt-3">
            <div className="flex items-center justify-between gap-2 text-taupe">
              <dt>Base service</dt>
              <dd className="font-medium text-espresso">
                {formatPhpFromCentavos(estimate.baseCentavos)}
              </dd>
            </div>
            {estimate.addonsCentavos > 0 && (
              <div className="flex items-center justify-between gap-2 text-taupe">
                <dt>Selected add-ons</dt>
                <dd className="font-medium text-espresso">
                  {formatPhpFromCentavos(estimate.addonsCentavos)}
                </dd>
              </div>
            )}
            {couponCode.trim() && (
              <div className="flex items-center justify-between gap-2 text-rosewood">
                <dt>Coupon code</dt>
                <dd className="font-mono font-semibold">
                  {couponCode.trim().toUpperCase()}
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-2 border-t border-border-warm pt-2 text-sm font-semibold text-espresso">
              <dt>Estimated total</dt>
              <dd>{formatPhpFromCentavos(estimate.estimatedTotalCentavos)}</dd>
            </div>
            <div className="flex items-center justify-between gap-2 text-rosewood">
              <dt>Required 50% deposit</dt>
              <dd className="font-semibold">
                {formatPhpFromCentavos(estimate.requiredDepositCentavos)}
              </dd>
            </div>
          </dl>
          <p className="border-t border-border-warm pt-3 text-[11px] leading-relaxed text-taupe">
            Transportation fee is quoted by address and added to your remaining balance on session day.
          </p>
        </div>
      )}
    </aside>
  );
}
