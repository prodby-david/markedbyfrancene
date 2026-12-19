import { MapPin } from 'lucide-react';
import { formatPhpFromCentavos } from '../../../../shared/lib/currency';
import {
  formatManilaDate,
  formatManilaTimeRange,
} from '../../../../shared/lib/datetime';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import type { ClientBookingsLedgerItemsProps } from '../../types/clientBookings.types';
import { BookingStatusBadge } from '../../../../shared/ui/BookingStatusBadge';

export function ClientBookingsLedgerTable({
  bookings,
  onOpenBooking,
}: ClientBookingsLedgerItemsProps) {
  return (
    <div className="hidden overflow-x-auto xl:block">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border-warm bg-sand/25 text-xs font-medium text-taupe">
            <th scope="col" className="whitespace-nowrap py-3 pl-6 pr-3">
              Reference
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-3">
              Service and location
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-3">
              Schedule
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-3 py-3 text-right"
            >
              Deposit / Total
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-3">
              Status
            </th>
            <th
              scope="col"
              className="whitespace-nowrap py-3 pl-3 pr-6 text-right"
            >
              Action
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-warm">
          {bookings.map((booking) => (
            <tr
              key={booking.id}
              onClick={() => onOpenBooking(booking.id)}
              className="cursor-pointer transition-colors hover:bg-sand/30"
            >
              <td className="whitespace-nowrap py-4 pl-6 pr-3 align-middle">
                <span className="font-mono text-xs font-semibold text-rosewood tabular-nums">
                  {booking.reference_code}
                </span>
              </td>
              <td className="min-w-0 px-3 py-4 align-middle">
                <p className="font-medium text-espresso">
                  {booking.service_name_snapshot}
                </p>
                <p className="mt-0.5 inline-flex max-w-64 items-center gap-1 text-xs text-taupe">
                  <MapPin
                    className="h-3.5 w-3.5 shrink-0 text-rosewood"
                    aria-hidden="true"
                  />
                  <span className="truncate">{booking.service_address}</span>
                </p>
              </td>
              <td className="whitespace-nowrap px-3 py-4 align-middle text-xs tabular-nums">
                <p className="font-medium text-espresso">
                  {formatManilaDate(booking.start_at)}
                </p>
                <p className="text-taupe">
                  {formatManilaTimeRange(booking.start_at, booking.end_at)}
                </p>
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-right align-middle text-xs tabular-nums">
                <p className="font-semibold text-espresso">
                  {formatPhpFromCentavos(booking.deposit_required_centavos)}
                </p>
                <p className="text-taupe">
                  of {formatPhpFromCentavos(booking.total_centavos)}
                </p>
              </td>
              <td className="whitespace-nowrap px-3 py-4 align-middle">
                <BookingStatusBadge status={booking.status} variant="client" />
              </td>
              <td className="whitespace-nowrap py-4 pl-3 pr-6 text-right align-middle">
                <PortalButton
                  variant={
                    booking.status === 'pending_deposit'
                      ? 'accent'
                      : 'secondary'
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
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
