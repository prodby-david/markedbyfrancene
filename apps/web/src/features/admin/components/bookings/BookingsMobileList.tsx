import { formatPhpFromCentavos } from '../../../../shared/lib/currency';
import {
  formatManilaDate,
  formatManilaTimeRange,
} from '../../../../shared/lib/datetime';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import type { BookingsTableProps } from '../../types/adminBookings.types';
import { BookingStatusBadge } from '../../../../shared/ui/BookingStatusBadge';
import { ClientMonogram } from '../../ui/ClientMonogram';

export function BookingsMobileList({
  bookings,
  onInspectBooking,
}: BookingsTableProps) {
  return (
    <ul className="divide-y divide-border-warm/70 lg:hidden">
      {bookings.map((booking) => (
        <li
          key={booking.id}
          onClick={() => onInspectBooking(booking)}
          className="cursor-pointer space-y-3 px-4 py-4 transition-colors hover:bg-sand/25"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <ClientMonogram name={booking.client_name} size="sm" />
              <div className="min-w-0">
                <h2 className="truncate font-sans text-sm font-semibold text-espresso">
                  {booking.client_name}
                </h2>
                <p className="font-mono text-xs tracking-[0.01em] text-taupe tabular-nums">
                  {booking.reference_code}
                </p>
              </div>
            </div>
            <BookingStatusBadge status={booking.status} />
          </div>

          <div className="space-y-0.5 text-sm">
            <p className="font-medium text-espresso">
              {booking.service_name_snapshot}
            </p>
            <p className="text-xs text-taupe tabular-nums">
              {formatManilaDate(booking.start_at)},{' '}
              {formatManilaTimeRange(booking.start_at, booking.end_at)}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-sm tabular-nums">
              <span className="font-semibold text-espresso">
                {formatPhpFromCentavos(booking.deposit_required_centavos)}
              </span>{' '}
              <span className="text-xs text-taupe">
                deposit of {formatPhpFromCentavos(booking.total_centavos)}
              </span>
            </div>
            <PortalButton
              variant={
                booking.status === 'pending_verification'
                  ? 'accent'
                  : 'secondary'
              }
              size="sm"
              aria-label={`${booking.status === 'pending_verification' ? 'Review receipt for' : 'Open booking for'} ${booking.client_name}`}
              onClick={() => onInspectBooking(booking)}
            >
              {booking.status === 'pending_verification' ? 'Review' : 'Open'}
            </PortalButton>
          </div>
        </li>
      ))}
    </ul>
  );
}
