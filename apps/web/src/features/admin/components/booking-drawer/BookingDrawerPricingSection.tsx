import { formatPhpFromCentavos } from '../../../../shared/lib/currency';
import type { BookingDrawerPricingSectionProps } from '../../types/adminBookings.types';

export function BookingDrawerPricingSection({
  booking,
}: BookingDrawerPricingSectionProps) {
  return (
    <section className="py-5">
      <h3 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
        Pricing breakdown
      </h3>
      <dl className="mt-3 space-y-2 text-sm tabular-nums">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-taupe">{booking.service_name_snapshot}</dt>
          <dd className="font-medium text-espresso">
            {formatPhpFromCentavos(booking.base_price_centavos)}
          </dd>
        </div>
        {booking.addons.map((addon) => (
          <div
            key={addon.id}
            className="flex items-center justify-between gap-2"
          >
            <dt className="text-taupe">
              {addon.name_snapshot} x {addon.quantity}
            </dt>
            <dd className="font-medium text-espresso">
              {formatPhpFromCentavos(addon.line_total_centavos)}
            </dd>
          </div>
        ))}
        {booking.travel_fee_centavos > 0 && (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-taupe">
              {booking.travel_fee_confirmed_at
                ? 'Transportation fee'
                : 'Est. round-trip travel'}
            </dt>
            <dd className="font-medium text-espresso">
              {formatPhpFromCentavos(booking.travel_fee_centavos)}
            </dd>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-border-warm pt-2.5 font-semibold text-espresso">
          <dt>Booking total</dt>
          <dd>{formatPhpFromCentavos(booking.total_centavos)}</dd>
        </div>
      </dl>

      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3 rounded-md bg-sand/75 px-3.5 py-3 tabular-nums">
        <div>
          <p className="text-xs font-semibold text-rosewood">
            Required downpayment
          </p>
          <p className="mt-0.5 text-xs text-taupe">
            Balance on session day:{' '}
            <span className="font-medium text-espresso">
              {formatPhpFromCentavos(
                Math.max(
                  0,
                  booking.total_centavos - booking.deposit_required_centavos,
                ),
              )}
            </span>
          </p>
        </div>
        <p className="text-lg font-semibold leading-none tracking-[-0.02em] text-rosewood">
          {formatPhpFromCentavos(booking.deposit_required_centavos)}
        </p>
      </div>
    </section>
  );
}
