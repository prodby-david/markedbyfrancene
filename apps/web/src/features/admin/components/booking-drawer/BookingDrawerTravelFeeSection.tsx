import { Car, Edit3 } from 'lucide-react';
import { formatPhpFromCentavos } from '../../../../shared/lib/currency';
import { Badge } from '../../../../shared/ui/Badge';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import type { BookingDrawerTravelFeeSectionProps } from '../../types/adminBookings.types';

export function BookingDrawerTravelFeeSection({
  booking,
  isMutating,
  onEditTravelFee,
}: BookingDrawerTravelFeeSectionProps) {
  const canEditTravelFee =
    booking.status === 'pending_deposit' ||
    booking.status === 'pending_verification' ||
    booking.status === 'confirmed';
  const estimatedOneWayCentavos = booking.estimated_one_way_fare_centavos;
  const hasEstimate = typeof estimatedOneWayCentavos === 'number';
  const hasConfirmedFee = Boolean(booking.travel_fee_confirmed_at);
  const isEmptyTravelFee = !hasConfirmedFee && !hasEstimate;
  const isPendingReview = !hasConfirmedFee && hasEstimate;

  return (
    <section className="py-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
          Transportation fee
        </h3>
        {hasConfirmedFee ? (
          <Badge variant="espresso">Confirmed</Badge>
        ) : isPendingReview ? (
          <Badge variant="rosewood">Pending review</Badge>
        ) : null}
      </div>

      <div className="mt-3 space-y-3 text-xs tabular-nums">
        {isEmptyTravelFee ? (
          <div className="rounded-md border border-border-warm/60 bg-sand/25">
            <PortalEmptyState
              compact
              framed={false}
              icon={<Car className="h-4 w-4" aria-hidden="true" />}
              title="No transportation fee details yet"
              description="No fare estimate has been submitted for this booking yet."
            />
          </div>
        ) : (
          <>
            {hasConfirmedFee && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-sand/60 px-3 py-2.5">
                <span className="text-taupe">Confirmed round-trip fee</span>
                <span className="text-sm font-semibold text-espresso">
                  {formatPhpFromCentavos(booking.travel_fee_centavos)}
                </span>
              </div>
            )}

            {typeof estimatedOneWayCentavos === 'number' && (
              <p className="rounded-md bg-sand/45 px-3 py-2 text-taupe">
                Client estimate:{' '}
                <span className="font-semibold text-espresso">
                  {formatPhpFromCentavos(estimatedOneWayCentavos)} one-way × 2 ={' '}
                  {formatPhpFromCentavos(estimatedOneWayCentavos * 2)} round-trip
                </span>
              </p>
            )}
          </>
        )}

        {canEditTravelFee && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <PortalButton
              variant={isPendingReview ? 'accent' : 'secondary'}
              size="sm"
              disabled={isMutating}
              onClick={onEditTravelFee}
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {hasConfirmedFee ? 'Update fee' : 'Set travel fee'}
              </span>
            </PortalButton>
          </div>
        )}
      </div>
    </section>
  );
}
