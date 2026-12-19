import { formatPhpFromCentavos } from '../../../../shared/lib/currency';
import type { BookingDossierPriceSummaryProps } from '../../types/clientBookings.types';

export function BookingDossierPriceSummary({
  booking,
}: BookingDossierPriceSummaryProps) {
  const remainingBalance = Math.max(
    0,
    booking.total_centavos - booking.deposit_required_centavos,
  );

  return (
    <div className="space-y-2.5 py-5 text-xs tabular-nums">
      <h3 className="font-sans text-sm font-semibold text-espresso">
        Price summary
      </h3>
      <dl className="space-y-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-taupe">
          <dt className="min-w-0">Base package</dt>
          <dd className="shrink-0 font-medium text-espresso">
            {formatPhpFromCentavos(booking.base_price_centavos)}
          </dd>
        </div>
        {booking.addons.map((addon) => (
          <div
            key={addon.id}
            className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-taupe"
          >
            <dt className="min-w-0 break-words">
              {addon.name_snapshot} x {addon.quantity}
            </dt>
            <dd className="shrink-0 font-medium text-espresso">
              {formatPhpFromCentavos(addon.line_total_centavos)}
            </dd>
          </div>
        ))}
        {booking.travel_fee_centavos > 0 && (
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-taupe">
            <dt className="min-w-0">
              {booking.travel_fee_confirmed_at
                ? 'Transportation fee'
                : 'Est. round-trip travel'}
            </dt>
            <dd className="shrink-0 font-medium text-espresso">
              {formatPhpFromCentavos(booking.travel_fee_centavos)}
            </dd>
          </div>
        )}
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 border-t border-border-warm pt-2 text-sm font-semibold text-espresso">
          <dt className="min-w-0">Total reservation rate</dt>
          <dd className="shrink-0">
            {formatPhpFromCentavos(booking.total_centavos)}
          </dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-rosewood">
          <dt className="min-w-0">Required 50% deposit</dt>
          <dd className="shrink-0 font-semibold">
            {formatPhpFromCentavos(booking.deposit_required_centavos)}
          </dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-taupe">
          <dt className="min-w-0">Balance due on session day</dt>
          <dd className="shrink-0 font-medium text-espresso">
            {formatPhpFromCentavos(remainingBalance)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
