import { Check, Clock, Copy, MapPin } from 'lucide-react';
import { PortalButtonLink } from '../../../../components/ui/PortalButton';
import { useCopyToClipboard } from '../../../../hooks/useCopyToClipboard';
import {
  formatDurationMinutes,
  formatPhpFromCentavos,
} from '../../../../lib/currency';
import {
  formatManilaDate,
  formatManilaTimeRange,
} from '../../../../lib/datetime';
import { useClientBookingMutations } from '../../hooks/useClientBookings';
import { useHoldCountdown } from '../../hooks/useHoldCountdown';
import type { BookingDossierPanelProps } from '../../types/clientFeature.types';
import { ClientStatusBadge } from '../ClientStatusBadge';
import { BookingInspoPanel } from './BookingInspoPanel';
import { BookingManagePanel } from './BookingManagePanel';
import { BookingReviewPanel } from './BookingReviewPanel';
import { DepositProofPanel } from './DepositProofPanel';

export function BookingDossierPanel({
  booking,
  showDetailRouteLink = false,
}: BookingDossierPanelProps) {
  const { copiedKey, copyValue } = useCopyToClipboard();
  const mutations = useClientBookingMutations();
  const countdown = useHoldCountdown(
    booking.status === 'pending_deposit' ? booking.hold_expires_at : null,
  );

  const remainingBalance = Math.max(
    0,
    booking.total_centavos - booking.deposit_required_centavos,
  );

  return (
    <div className="divide-y divide-border-warm">
      <div className="space-y-3 pb-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-sans text-lg font-semibold text-espresso">
              {booking.service_name_snapshot}
            </h2>
            <button
              type="button"
              onClick={() => {
                void copyValue('ref', booking.reference_code);
              }}
              aria-label={`Copy booking reference ${booking.reference_code}`}
              className="mt-1 inline-flex items-center gap-1.5 rounded-sm font-sans text-xs font-semibold text-rosewood transition-colors hover:text-espresso active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood tabular-nums cursor-pointer"
            >
              <span className="font-mono">{booking.reference_code}</span>
              {copiedKey === 'ref' ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-rosewood">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Copied
                </span>
              ) : (
                <Copy className="h-3 w-3 opacity-80" aria-hidden="true" />
              )}
            </button>
          </div>
          <ClientStatusBadge status={booking.status} />
        </div>

        <div className="space-y-1.5 rounded-md bg-sand/50 p-3.5 text-xs">
          <p className="flex items-center gap-2 font-medium text-espresso tabular-nums">
            <Clock className="h-3.5 w-3.5 text-rosewood" aria-hidden="true" />
            <span>
              {formatManilaDate(booking.start_at)},{' '}
              {formatManilaTimeRange(booking.start_at, booking.end_at)} (
              {formatDurationMinutes(booking.total_duration_minutes)})
            </span>
          </p>
          <p className="flex items-center gap-2 text-taupe">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-rosewood" aria-hidden="true" />
            <span>{booking.service_address}</span>
          </p>
        </div>

        {booking.status === 'pending_deposit' && countdown.label && (
          <p className="rounded-md bg-blush-100/75 px-3.5 py-2 text-xs font-semibold text-rosewood tabular-nums">
            {countdown.isExpired
              ? 'Hold window expired.'
              : `Temporary hold expires in ${countdown.label}`}
          </p>
        )}

        {showDetailRouteLink && (
          <div>
            <PortalButtonLink
              to={`/bookings/${booking.id}`}
              variant="quiet"
              size="sm"
            >
              Open dedicated booking page
            </PortalButtonLink>
          </div>
        )}
      </div>

      <div className="space-y-2.5 py-5 text-xs tabular-nums">
        <h3 className="font-sans text-sm font-semibold text-espresso">
          Price summary
        </h3>
        <dl className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-taupe">
            <dt>Base package</dt>
            <dd className="font-medium text-espresso">
              {formatPhpFromCentavos(booking.base_price_centavos)}
            </dd>
          </div>
          {booking.addons.map((addon) => (
            <div
              key={addon.id}
              className="flex items-center justify-between gap-2 text-taupe"
            >
              <dt>
                {addon.name_snapshot} x {addon.quantity}
              </dt>
              <dd className="font-medium text-espresso">
                {formatPhpFromCentavos(addon.line_total_centavos)}
              </dd>
            </div>
          ))}
          {booking.travel_fee_centavos > 0 && (
            <div className="flex items-center justify-between gap-2 text-taupe">
              <dt>Transportation fee</dt>
              <dd className="font-medium text-espresso">
                {formatPhpFromCentavos(booking.travel_fee_centavos)}
              </dd>
            </div>
          )}
          {booking.discount_centavos && booking.discount_centavos > 0 ? (
            <div className="flex items-center justify-between gap-2 text-rosewood">
              <dt>Loyalty coupon discount</dt>
              <dd className="font-medium">
                -{formatPhpFromCentavos(booking.discount_centavos)}
              </dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-2 border-t border-border-warm pt-2 text-sm font-semibold text-espresso">
            <dt>Total reservation rate</dt>
            <dd>{formatPhpFromCentavos(booking.total_centavos)}</dd>
          </div>
          <div className="flex items-center justify-between gap-2 text-rosewood">
            <dt>Required 50% deposit</dt>
            <dd className="font-semibold">
              {formatPhpFromCentavos(booking.deposit_required_centavos)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 text-taupe">
            <dt>Balance due on session day</dt>
            <dd className="font-medium text-espresso">
              {formatPhpFromCentavos(remainingBalance)}
            </dd>
          </div>
        </dl>
      </div>

      <DepositProofPanel
        booking={booking}
        isMutating={mutations.isMutating}
        onUploadProof={async ({ file, paymentReference }) => {
          await mutations.uploadDepositProofMutation.mutateAsync({
            bookingId: booking.id,
            file,
            paymentReference,
          });
        }}
        onOpenReceipt={async () => {
          await mutations.openDepositReceiptMutation.mutateAsync(booking.id);
        }}
      />

      <BookingInspoPanel
        booking={booking}
        isMutating={mutations.isMutating}
        onAttachInspo={async ({ file, caption }) => {
          await mutations.attachInspoMutation.mutateAsync({
            bookingId: booking.id,
            file,
            caption,
          });
        }}
        onDeleteInspo={async (mediaId) => {
          await mutations.deleteInspoMutation.mutateAsync({
            bookingId: booking.id,
            mediaId,
          });
        }}
      />

      <BookingManagePanel
        booking={booking}
        isMutating={mutations.isMutating}
        onReschedule={async (startAtUtc) => {
          await mutations.rescheduleBookingMutation.mutateAsync({
            bookingId: booking.id,
            payload: { start_at: startAtUtc },
          });
        }}
        onCancel={async (reason) => {
          await mutations.cancelBookingMutation.mutateAsync({
            bookingId: booking.id,
            payload: { reason },
          });
        }}
      />

      <BookingReviewPanel
        booking={booking}
        isMutating={mutations.isMutating}
        onSubmitReview={async (payload) => {
          await mutations.submitReviewMutation.mutateAsync({
            bookingId: booking.id,
            payload,
          });
        }}
      />
    </div>
  );
}
