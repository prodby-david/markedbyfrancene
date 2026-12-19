import { CalendarCheck, Clock, MapPin, Upload } from 'lucide-react';
import { formatPhpFromCentavos } from '../../../../shared/lib/currency';
import {
  formatManilaDate,
  formatManilaTimeRange,
} from '../../../../shared/lib/datetime';
import { PortalButton, PortalButtonLink } from '../../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import type { NextAppointmentDossierProps } from '../../types/clientBookings.types';
import { BookingStatusBadge } from '../../../../shared/ui/BookingStatusBadge';
import { HoldCountdownBanner } from './HoldCountdownBanner';

export { NextAppointmentDossierSkeleton } from './NextAppointmentDossierSkeleton';

export function NextAppointmentDossier({
  booking,
  onOpenBooking,
}: NextAppointmentDossierProps) {
  if (!booking) {
    return (
      <section
        aria-label="Next appointment"
        className="flex h-full flex-col overflow-hidden rounded-lg border border-border-warm bg-cream"
      >
        <div className="border-b border-border-warm bg-sand/40 px-5 py-3.5 sm:px-6">
          <h2 className="font-sans text-sm font-semibold text-espresso">
            Next appointment
          </h2>
        </div>
        <div className="flex flex-1 items-center justify-center p-2">
          <PortalEmptyState
            compact
            framed={false}
            icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
            title="No upcoming appointment yet"
            description="Select a makeup package and reserve an open schedule to hold your date."
            actionLabel="Book session"
            actionTo="/book"
          />
        </div>
      </section>
    );
  }

  const needsReceipt = booking.status === 'pending_deposit';
  const verifying = booking.status === 'pending_verification';

  return (
    <section
      aria-label="Priority appointment"
      className="flex h-full flex-col overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-border-warm bg-sand/40 px-5 py-3.5 sm:px-6">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <h2 className="font-sans text-sm font-semibold text-espresso">
            {needsReceipt
              ? 'Action needed on your hold'
              : verifying
                ? 'Deposit verification in progress'
                : 'Next confirmed appointment'}
          </h2>
          <BookingStatusBadge status={booking.status} variant="client" />
        </div>
        <span className="shrink-0 whitespace-nowrap font-mono text-xs font-semibold text-rosewood tabular-nums">
          {booking.reference_code}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="space-y-1.5">
            <p className="break-words font-sans text-base font-semibold text-espresso">
              {booking.service_name_snapshot}
            </p>
            <p className="flex items-start gap-2 text-xs leading-[1.45] text-taupe tabular-nums">
              <Clock
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rosewood"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">
                {formatManilaDate(booking.start_at)},{' '}
                {formatManilaTimeRange(booking.start_at, booking.end_at)}
              </span>
            </p>
            <p className="flex items-start gap-2 text-xs leading-[1.45] text-taupe">
              <MapPin
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rosewood"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">{booking.service_address}</span>
            </p>
          </div>

          {needsReceipt && (
            <HoldCountdownBanner
              holdExpiresAt={booking.hold_expires_at}
              variant="priority"
            />
          )}

          {verifying && (
            <div className="rounded-md bg-sand/55 px-3.5 py-2.5 text-xs leading-[1.45] text-espresso">
              Your downpayment proof is queued for Francene&apos;s verification.
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-3.5 rounded-md bg-sand/45 p-4 md:w-64 md:shrink-0">
          <div className="space-y-1 text-xs tabular-nums">
            <p className="text-taupe">
              {needsReceipt ? 'Required downpayment' : 'Session total'}
            </p>
            <p className="whitespace-nowrap font-sans text-lg font-semibold text-espresso">
              {formatPhpFromCentavos(
                needsReceipt
                  ? booking.deposit_required_centavos
                  : booking.total_centavos,
              )}
            </p>
            {needsReceipt && (
              <p className="whitespace-nowrap text-taupe">
                Total rate {formatPhpFromCentavos(booking.total_centavos)}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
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
