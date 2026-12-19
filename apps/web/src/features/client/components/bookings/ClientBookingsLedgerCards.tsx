import { MapPin } from 'lucide-react';
import { formatPhpFromCentavos } from '../../../../shared/lib/currency';
import {
  formatManilaDate,
  formatManilaTimeRange,
} from '../../../../shared/lib/datetime';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import type { ClientBookingsLedgerItemsProps } from '../../types/clientBookings.types';
import { BookingStatusBadge } from '../../../../shared/ui/BookingStatusBadge';

export function ClientBookingsLedgerCards({
  bookings,
  onOpenBooking,
}: ClientBookingsLedgerItemsProps) {
  return (
    <ul className="divide-y divide-border-warm xl:hidden">
      {bookings.map((booking) => (
        <li
          key={booking.id}
          onClick={() => onOpenBooking(booking.id)}
          className="cursor-pointer space-y-3 px-5 py-4 transition-colors hover:bg-sand/30 sm:px-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <span className="whitespace-nowrap font-mono text-xs font-semibold text-rosewood tabular-nums">
                {booking.reference_code}
              </span>
              <p className="mt-0.5 break-words text-sm font-semibold text-espresso">
                {booking.service_name_snapshot}
              </p>
            </div>
            <div className="shrink-0">
              <BookingStatusBadge status={booking.status} variant="client" />
            </div>
          </div>

          <div className="space-y-1 text-xs text-taupe">
            <p className="tabular-nums">
              {formatManilaDate(booking.start_at)},{' '}
              {formatManilaTimeRange(booking.start_at, booking.end_at)}
            </p>
            <p className="flex items-start gap-1.5">
              <MapPin
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rosewood"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">
                {booking.service_address}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="whitespace-nowrap text-xs font-semibold text-espresso tabular-nums">
              {formatPhpFromCentavos(booking.deposit_required_centavos)} deposit{' '}
              <span className="font-normal text-taupe">
                of {formatPhpFromCentavos(booking.total_centavos)}
              </span>
            </span>
            <PortalButton
              variant={
                booking.status === 'pending_deposit' ? 'accent' : 'secondary'
              }
              size="sm"
              onClick={(event) => {
                event.stopPropagation();
                onOpenBooking(booking.id);
              }}
            >
              {booking.status === 'pending_deposit'
                ? 'Upload receipt'
                : 'View booking'}
            </PortalButton>
          </div>
        </li>
      ))}
    </ul>
  );
}
