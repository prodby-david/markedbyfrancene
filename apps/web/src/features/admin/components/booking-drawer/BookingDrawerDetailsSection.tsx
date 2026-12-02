import {
  Award,
  CalendarClock,
  Check,
  Clock,
  Copy,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { PortalButton } from '../../../../components/ui/PortalButton';
import { formatDurationMinutes } from '../../../../lib/currency';
import {
  formatManilaDate,
  formatManilaDateTime,
  formatManilaTimeRange,
} from '../../../../lib/datetime';
import { formatLoyaltyCouponDiscount } from '../../../../lib/loyalty';
import type { BookingDrawerDetailsSectionProps } from '../../types/adminFeature.types';

export function BookingDrawerDetailsSection({
  booking,
  clientLoyalty,
  loyaltyPolicy,
  isMutating,
  copiedKey,
  onCopy,
  onRedeemActiveCoupon,
}: BookingDrawerDetailsSectionProps) {
  const threshold = Math.max(
    1,
    loyaltyPolicy?.required_completed_bookings ?? 5,
  );
  const activeCoupon = clientLoyalty?.active_coupon ?? null;
  const completesMilestoneNow =
    booking.status === 'confirmed' &&
    clientLoyalty !== null &&
    clientLoyalty !== undefined &&
    clientLoyalty.remaining_to_next_reward === 1;

  return (
    <>
      <section className="space-y-3 py-5 first:pt-0 text-sm">
        <h3 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
          Client and session details
        </h3>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <p className="inline-flex min-w-0 items-center gap-2 text-espresso">
            <Mail className="h-4 w-4 shrink-0 text-taupe" aria-hidden="true" />
            <span className="truncate">{booking.client_email}</span>
          </p>
          <button
            type="button"
            onClick={() => {
              void onCopy('phone', booking.client_phone);
            }}
            aria-label={`Copy client phone ${booking.client_phone}`}
            className="inline-flex items-center gap-2 text-left text-espresso transition-colors hover:text-rosewood focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood tabular-nums cursor-pointer"
          >
            <Phone className="h-4 w-4 shrink-0 text-taupe" aria-hidden="true" />
            <span>{booking.client_phone}</span>
            {copiedKey === 'phone' ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-rosewood">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Copied
              </span>
            ) : (
              <Copy className="h-3.5 w-3.5 text-taupe" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="space-y-1.5 pt-1">
          <p className="inline-flex items-start gap-2 font-medium text-espresso tabular-nums">
            <CalendarClock
              className="mt-0.5 h-4 w-4 shrink-0 text-taupe"
              aria-hidden="true"
            />
            <span>
              {formatManilaDate(booking.start_at)},{' '}
              {formatManilaTimeRange(booking.start_at, booking.end_at)}
            </span>
          </p>
          <p className="inline-flex items-start gap-2 text-xs text-taupe tabular-nums">
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              Buffer:{' '}
              {formatManilaTimeRange(
                booking.occupied_start_at,
                booking.occupied_end_at,
              )}{' '}
              ({formatDurationMinutes(booking.total_duration_minutes)})
            </span>
          </p>
          <p className="inline-flex items-start gap-2 text-espresso">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-taupe"
              aria-hidden="true"
            />
            <span>
              <strong className="font-medium">Service address:</strong>{' '}
              {booking.service_address}
            </span>
          </p>
          {booking.hold_expires_at && booking.status === 'pending_deposit' && (
            <p className="text-xs font-medium text-rosewood tabular-nums">
              Slot hold expires: {formatManilaDateTime(booking.hold_expires_at)}
            </p>
          )}
          {booking.reschedule_count > 0 && (
            <p className="text-xs text-taupe tabular-nums">
              Rescheduled {booking.reschedule_count}{' '}
              {booking.reschedule_count === 1 ? 'time' : 'times'}
            </p>
          )}
        </div>

        {booking.client_notes && (
          <div className="rounded-md bg-sand/50 p-3.5">
            <p className="text-xs font-medium text-taupe">Client notes</p>
            <p className="mt-1 max-w-[65ch] text-sm leading-[1.6] text-pretty text-espresso">
              {booking.client_notes}
            </p>
          </div>
        )}

        {booking.cancellation_reason && (
          <div className="rounded-md bg-blush-100/70 p-3.5">
            <p className="text-xs font-medium text-rosewood">
              Reason
            </p>
            <p className="mt-1 max-w-[65ch] text-sm leading-[1.55] text-pretty text-espresso">
              {booking.cancellation_reason}
            </p>
          </div>
        )}
      </section>

      {clientLoyalty && (
        <section className="space-y-3 py-5 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
              Repeat-client loyalty
            </h3>
            <span className="text-xs font-medium text-taupe tabular-nums">
              {clientLoyalty.completed_bookings_count} completed (milestone every{' '}
              {threshold})
            </span>
          </div>

          {completesMilestoneNow && (
            <div className="flex items-start gap-2.5 rounded-md border border-champagne/60 bg-sand/55 px-3.5 py-3 text-xs leading-[1.5] text-espresso tabular-nums">
              <Award
                className="mt-0.5 h-4 w-4 shrink-0 text-rosewood"
                aria-hidden="true"
              />
              <p>
                <span className="font-semibold">Milestone session:</span>{' '}
                marking this booking completed reaches visit{' '}
                {clientLoyalty.next_milestone_at} and automatically issues a
                repeat-client discount coupon.
              </p>
            </div>
          )}

          {activeCoupon ? (
            <div className="flex flex-col gap-3 rounded-md bg-sand/55 p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs text-taupe">Active repeat-client coupon</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-espresso tabular-nums">
                  {activeCoupon.code}
                </p>
                <p className="text-xs font-medium text-rosewood">
                  {formatLoyaltyCouponDiscount(activeCoupon)}, expires{' '}
                  {formatManilaDate(activeCoupon.expires_at)}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <PortalButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    void onCopy(activeCoupon.code, activeCoupon.code);
                  }}
                >
                  {copiedKey === activeCoupon.code ? 'Copied' : 'Copy code'}
                </PortalButton>
                {onRedeemActiveCoupon && (
                  <PortalButton
                    variant="accent"
                    size="sm"
                    disabled={isMutating}
                    onClick={() => {
                      void onRedeemActiveCoupon();
                    }}
                  >
                    Mark redeemed
                  </PortalButton>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-taupe tabular-nums">
              {clientLoyalty.unclaimed_rewards_count > 0
                ? 'Client has an unclaimed loyalty reward ready in the Loyalty tab.'
                : `${clientLoyalty.remaining_to_next_reward} more completed ${clientLoyalty.remaining_to_next_reward === 1 ? 'session' : 'sessions'} needed for the next discount coupon.`}
            </p>
          )}
        </section>
      )}
    </>
  );
}
