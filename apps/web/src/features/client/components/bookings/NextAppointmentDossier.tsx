import { CalendarCheck, Clock, MapPin, Upload } from 'lucide-react';
import { PortalButton, PortalButtonLink } from '../../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../../components/ui/PortalEmptyState';
import { formatPhpFromCentavos } from '../../../../lib/currency';
import {
  formatManilaDate,
  formatManilaTimeRange,
} from '../../../../lib/datetime';
import { useHoldCountdown } from '../../hooks/useHoldCountdown';
import type { NextAppointmentDossierProps } from '../../types/clientFeature.types';
import { ClientStatusBadge } from '../ClientStatusBadge';

export function NextAppointmentDossier({
  booking,
  onOpenBooking,
}: NextAppointmentDossierProps) {
  const countdown = useHoldCountdown(
    booking?.status === 'pending_deposit' ? booking.hold_expires_at : null,
  );

  if (!booking) {
    return (
      <section
        aria-label="Next appointment"
        className="overflow-hidden rounded-lg border border-border-warm bg-cream"
      >
        <div className="border-b border-border-warm bg-sand/40 px-5 py-3">
          <h2 className="font-sans text-sm font-semibold text-espresso">
            Next appointment
          </h2>
        </div>
        <PortalEmptyState
          compact
          framed={false}
          icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
          title="No upcoming appointment yet"
          description="Select a makeup package and reserve an open Asia/Manila schedule to hold your date."
          actionLabel="Book session"
          actionTo="/book"
        />
      </section>
    );
  }

  const needsReceipt = booking.status === 'pending_deposit';
  const verifying = booking.status === 'pending_verification';

  return (
    <section
      aria-label="Priority appointment"
      className="overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm bg-sand/40 px-5 py-3">
        <div className="flex items-center gap-2.5">
          <h2 className="font-sans text-sm font-semibold text-espresso">
            {needsReceipt
              ? 'Action needed on your hold'
              : verifying
                ? 'Deposit verification in progress'
                : 'Next confirmed appointment'}
          </h2>
          <ClientStatusBadge status={booking.status} />
        </div>
        <span className="font-mono text-xs font-semibold text-rosewood tabular-nums">
          {booking.reference_code}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-12 md:items-center">
        <div className="space-y-3 md:col-span-8">
          <div>
            <p className="font-sans text-base font-semibold text-espresso">
              {booking.service_name_snapshot}
            </p>
            <p className="mt-1 flex items-center gap-2 text-xs text-taupe tabular-nums">
              <Clock className="h-3.5 w-3.5 text-rosewood" aria-hidden="true" />
              <span>
                {formatManilaDate(booking.start_at)},{' '}
                {formatManilaTimeRange(booking.start_at, booking.end_at)}
              </span>
            </p>
            <p className="mt-1 flex items-center gap-2 text-xs text-taupe">
              <MapPin
                className="h-3.5 w-3.5 shrink-0 text-rosewood"
                aria-hidden="true"
              />
              <span>{booking.service_address}</span>
            </p>
          </div>

          {needsReceipt && countdown.label && (
            <div className="rounded-md bg-blush-100/75 px-3.5 py-2.5 text-xs text-rosewood tabular-nums">
              <span className="font-semibold">
                {countdown.isExpired
                  ? 'Reservation hold window expired.'
                  : `Upload deposit receipt within ${countdown.label} to keep this slot locked.`}
              </span>
            </div>
          )}

          {verifying && (
            <div className="rounded-md bg-sand/55 px-3.5 py-2.5 text-xs text-espresso">
              Your downpayment proof is queued for Francene&apos;s verification.
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-md bg-sand/45 p-4 md:col-span-4">
          <div className="space-y-1 text-xs tabular-nums">
            <p className="text-taupe">
              {needsReceipt ? 'Required downpayment' : 'Session total'}
            </p>
            <p className="font-sans text-lg font-semibold text-espresso">
              {formatPhpFromCentavos(
                needsReceipt
                  ? booking.deposit_required_centavos
                  : booking.total_centavos,
              )}
            </p>
            {needsReceipt && (
              <p className="text-taupe">
                Total rate {formatPhpFromCentavos(booking.total_centavos)}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <PortalButton
              variant={needsReceipt ? 'accent' : 'primary'}
              size="sm"
              fullWidth
              onClick={() => onOpenBooking(booking.id)}
            >
              {needsReceipt && (
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {needsReceipt ? 'Upload deposit proof' : 'Open booking details'}
              </span>
            </PortalButton>
            <PortalButtonLink
              to={`/bookings/${booking.id}`}
              variant="quiet"
              size="sm"
              fullWidth
            >
              Full page view
            </PortalButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
