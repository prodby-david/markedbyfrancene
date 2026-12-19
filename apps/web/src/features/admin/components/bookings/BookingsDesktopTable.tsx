import { MapPin } from 'lucide-react';
import { formatPhpFromCentavos } from '../../../../shared/lib/currency';
import {
  formatManilaDate,
  formatManilaTimeRange,
} from '../../../../shared/lib/datetime';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import type { BookingsTableProps } from '../../types/adminBookings.types';
import { BookingStatusBadge } from '../../../../shared/ui/BookingStatusBadge';
import { ClientMonogram } from '../../ui/ClientMonogram';

export function BookingsDesktopTable({
  bookings,
  onInspectBooking,
}: BookingsTableProps) {
  return (
    <div className="hidden overflow-x-auto lg:block">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border-warm/60 bg-cream text-[0.6875rem] font-semibold tracking-[0.02em] text-taupe">
            <th scope="col" className="whitespace-nowrap py-3 pl-5 pr-4">
              Client
            </th>
            <th scope="col" className="whitespace-nowrap px-4 py-3">
              Service
            </th>
            <th scope="col" className="whitespace-nowrap px-4 py-3">
              Schedule
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-4 py-3 text-right"
            >
              Deposit
            </th>
            <th scope="col" className="whitespace-nowrap px-4 py-3">
              Status
            </th>
            <th
              scope="col"
              className="whitespace-nowrap py-3 pl-4 pr-5 text-right"
            >
              Action
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-warm/70">
          {bookings.map((booking) => (
            <tr
              key={booking.id}
              onClick={() => onInspectBooking(booking)}
              className="cursor-pointer transition-colors hover:bg-sand/25"
            >
              <td className="py-3.5 pl-5 pr-4 align-middle">
                <div className="flex items-center gap-3">
                  <ClientMonogram name={booking.client_name} size="md" />
                  <div className="min-w-0">
                    <p className="font-semibold text-espresso">
                      {booking.client_name}
                    </p>
                    <p className="font-mono text-xs tracking-[0.01em] text-taupe tabular-nums">
                      {booking.reference_code}
                    </p>
                    <p className="text-xs text-taupe tabular-nums">
                      {booking.client_phone}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3.5 align-middle">
                <p className="font-medium text-espresso">
                  {booking.service_name_snapshot}
                </p>
                <p className="mt-0.5 inline-flex max-w-64 items-center gap-1 text-xs text-taupe">
                  <MapPin
                    className="h-3.5 w-3.5 shrink-0 text-taupe"
                    aria-hidden="true"
                  />
                  <span className="truncate">{booking.service_address}</span>
                </p>
              </td>
              <td className="px-4 py-3.5 align-middle tabular-nums">
                <p className="font-medium text-espresso">
                  {formatManilaDate(booking.start_at)}
                </p>
                <p className="mt-0.5 text-xs text-taupe">
                  {formatManilaTimeRange(booking.start_at, booking.end_at)}
                </p>
              </td>
              <td className="px-4 py-3.5 text-right align-middle tabular-nums">
                <p className="font-semibold text-espresso">
                  {formatPhpFromCentavos(booking.deposit_required_centavos)}
                </p>
                <p className="mt-0.5 text-xs text-taupe">
                  of {formatPhpFromCentavos(booking.total_centavos)}
                </p>
              </td>
              <td className="px-4 py-3.5 align-middle">
                <BookingStatusBadge status={booking.status} />
              </td>
              <td className="py-3.5 pl-4 pr-5 text-right align-middle">
                <PortalButton
                  variant={
                    booking.status === 'pending_verification'
                      ? 'accent'
                      : 'secondary'
                  }
                  size="sm"
                  aria-label={`${booking.status === 'pending_verification' ? 'Review receipt for' : 'Open booking for'} ${booking.client_name}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onInspectBooking(booking);
                  }}
                >
                  {booking.status === 'pending_verification'
                    ? 'Review'
                    : 'Open'}
                </PortalButton>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
