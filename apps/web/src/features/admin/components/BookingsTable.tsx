import { MapPin } from 'lucide-react';
import { PortalButton } from '../../../components/ui/PortalButton';
import { formatPhpFromCentavos } from '../../../lib/currency';
import {
  formatManilaDate,
  formatManilaTimeRange,
} from '../../../lib/datetime';
import type { BookingsTableProps } from '../types/adminFeature.types';
import { BookingStatusBadge } from './BookingStatusBadge';
import { ClientMonogram } from './ClientMonogram';

export function BookingsTable({
  bookings,
  onInspectBooking,
}: BookingsTableProps) {
  return (
    <>
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border-warm/75 bg-cream text-xs font-medium text-taupe">
              <th scope="col" className="whitespace-nowrap py-3 pl-5 pr-4">
                Client and reference
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">
                Service and location
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">
                Schedule (PHT)
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-4 py-3 text-right"
              >
                Deposit / Total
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
                className="transition-colors hover:bg-sand/25"
              >
                <td className="py-3.5 pl-5 pr-4 align-middle">
                  <div className="flex items-center gap-3">
                    <ClientMonogram name={booking.client_name} size="md" />
                    <div className="min-w-0">
                      <p className="font-semibold text-espresso">
                        {booking.client_name}
                      </p>
                      <p className="font-mono text-xs text-taupe tabular-nums">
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
                    onClick={() => onInspectBooking(booking)}
                  >
                    {booking.status === 'pending_verification'
                      ? 'Verify receipt'
                      : 'Inspect'}
                  </PortalButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-border-warm/70 lg:hidden">
        {bookings.map((booking) => (
          <li key={booking.id} className="space-y-3 px-4 py-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <ClientMonogram name={booking.client_name} size="sm" />
                <div className="min-w-0">
                  <h2 className="truncate font-sans text-sm font-semibold text-espresso">
                    {booking.client_name}
                  </h2>
                  <p className="font-mono text-xs text-taupe tabular-nums">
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
                onClick={() => onInspectBooking(booking)}
              >
                {booking.status === 'pending_verification'
                  ? 'Verify receipt'
                  : 'Inspect'}
              </PortalButton>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
