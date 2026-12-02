import { CalendarDays, MapPin } from 'lucide-react';
import { PortalButton } from '../../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../../components/ui/PortalEmptyState';
import { cn } from '../../../../lib/cn';
import { formatPhpFromCentavos } from '../../../../lib/currency';
import {
  formatManilaDate,
  formatManilaTimeRange,
} from '../../../../lib/datetime';
import { clientBookingTabOptions } from '../../data/clientNavigation';
import type { ClientBookingsLedgerProps } from '../../types/clientFeature.types';
import { ClientStatusBadge } from '../ClientStatusBadge';

export function ClientBookingsLedger({
  bookings,
  activeTab,
  counts,
  onTabChange,
  onOpenBooking,
}: ClientBookingsLedgerProps) {
  const emptyTitle =
    activeTab === 'action'
      ? 'No pending deposit actions'
      : activeTab === 'upcoming'
        ? 'No upcoming confirmed sessions'
        : 'No past bookings yet';

  const emptyDescription =
    activeTab === 'action'
      ? 'Reservations awaiting a downpayment upload or verification appear here.'
      : activeTab === 'upcoming'
        ? 'Confirmed appointments scheduled in Asia/Manila time appear here.'
        : 'Completed, cancelled, and expired sessions will be archived here.';

  return (
    <section
      aria-label="Your bookings ledger"
      className="overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm bg-sand/40 px-4 py-2.5 sm:px-5">
        <div
          role="tablist"
          aria-label="Filter your bookings"
          className="flex flex-1 gap-1 overflow-x-auto pb-0.5 sm:pb-0"
        >
          {clientBookingTabOptions.map((tab) => {
            const active = tab.value === activeTab;
            const count = counts[tab.value];
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.value)}
                className={cn(
                  'inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer',
                  active
                    ? 'border border-border-warm bg-cream text-espresso'
                    : 'border border-transparent text-taupe hover:bg-cream/65 hover:text-espresso',
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[11px] tabular-nums',
                    tab.value === 'action' && count > 0
                      ? 'bg-blush-100 text-rosewood'
                      : active
                        ? 'bg-sand text-espresso'
                        : 'bg-cream/80 text-taupe',
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {bookings.length === 0 ? (
        <PortalEmptyState
          compact
          framed={false}
          icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={activeTab === 'upcoming' ? 'Book session' : undefined}
          actionTo={activeTab === 'upcoming' ? '/book' : undefined}
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border-warm bg-sand/25 text-xs font-medium text-taupe">
                  <th scope="col" className="whitespace-nowrap py-2.5 pl-5 pr-3">
                    Reference
                  </th>
                  <th scope="col" className="whitespace-nowrap px-3 py-2.5">
                    Service and location
                  </th>
                  <th scope="col" className="whitespace-nowrap px-3 py-2.5">
                    Schedule (PHT)
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-2.5 text-right"
                  >
                    Deposit / Total
                  </th>
                  <th scope="col" className="whitespace-nowrap px-3 py-2.5">
                    Status
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap py-2.5 pl-3 pr-5 text-right"
                  >
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm">
                {bookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="transition-colors hover:bg-sand/30"
                  >
                    <td className="py-3.5 pl-5 pr-3 align-middle">
                      <span className="font-mono text-xs font-semibold text-rosewood tabular-nums">
                        {booking.reference_code}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 align-middle">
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
                    <td className="px-3 py-3.5 align-middle text-xs tabular-nums">
                      <p className="font-medium text-espresso">
                        {formatManilaDate(booking.start_at)}
                      </p>
                      <p className="text-taupe">
                        {formatManilaTimeRange(
                          booking.start_at,
                          booking.end_at,
                        )}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 text-right align-middle text-xs tabular-nums">
                      <p className="font-semibold text-espresso">
                        {formatPhpFromCentavos(
                          booking.deposit_required_centavos,
                        )}
                      </p>
                      <p className="text-taupe">
                        of {formatPhpFromCentavos(booking.total_centavos)}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 align-middle">
                      <ClientStatusBadge status={booking.status} />
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right align-middle">
                      <PortalButton
                        variant={
                          booking.status === 'pending_deposit'
                            ? 'accent'
                            : 'secondary'
                        }
                        size="sm"
                        onClick={() => onOpenBooking(booking.id)}
                      >
                        {booking.status === 'pending_deposit'
                          ? 'Upload receipt'
                          : 'View'}
                      </PortalButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="divide-y divide-border-warm md:hidden">
            {bookings.map((booking) => (
              <li key={booking.id} className="space-y-2.5 px-4 py-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-semibold text-rosewood tabular-nums">
                      {booking.reference_code}
                    </span>
                    <p className="mt-0.5 truncate text-sm font-semibold text-espresso">
                      {booking.service_name_snapshot}
                    </p>
                  </div>
                  <ClientStatusBadge status={booking.status} />
                </div>

                <p className="text-xs text-taupe tabular-nums">
                  {formatManilaDate(booking.start_at)},{' '}
                  {formatManilaTimeRange(booking.start_at, booking.end_at)}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs font-semibold text-espresso tabular-nums">
                    {formatPhpFromCentavos(booking.deposit_required_centavos)}{' '}
                    deposit of {formatPhpFromCentavos(booking.total_centavos)}
                  </span>
                  <PortalButton
                    variant={
                      booking.status === 'pending_deposit'
                        ? 'accent'
                        : 'secondary'
                    }
                    size="sm"
                    onClick={() => onOpenBooking(booking.id)}
                  >
                    {booking.status === 'pending_deposit'
                      ? 'Upload receipt'
                      : 'View'}
                  </PortalButton>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
