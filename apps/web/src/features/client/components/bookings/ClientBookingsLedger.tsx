import { CalendarDays } from 'lucide-react';
import { cn } from '../../../../shared/lib/cn';
import type { ClientBookingStatusBucket } from '../../../../shared/types/client.types';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import { PaginationControls } from '../../../../shared/ui/PaginationControls';
import { clientBookingTabOptions } from '../../constants/clientNavigation';
import type { ClientBookingsLedgerProps } from '../../types/clientBookings.types';
import { ClientBookingsLedgerCards } from './ClientBookingsLedgerCards';
import { ClientBookingsLedgerTable } from './ClientBookingsLedgerTable';

export { ClientBookingsLedgerSkeleton } from './ClientBookingsLedgerSkeleton';

const emptyLedgerCopy: Record<
  ClientBookingStatusBucket,
  { title: string; description: string }
> = {
  action: {
    title: 'No pending deposit actions',
    description:
      'Reservations awaiting a downpayment upload or verification appear here.',
  },
  upcoming: {
    title: 'No upcoming confirmed sessions',
    description:
      'Confirmed appointments appear here once your deposit is verified.',
  },
  past: {
    title: 'No past bookings yet',
    description:
      'Completed, cancelled, and expired sessions will be archived here.',
  },
};

export function ClientBookingsLedger({
  bookings,
  meta,
  isFetching = false,
  onPageChange,
  activeTab,
  counts,
  onTabChange,
  onOpenBooking,
}: ClientBookingsLedgerProps) {
  const emptyCopy = emptyLedgerCopy[activeTab];

  return (
    <section
      aria-label="Your bookings ledger"
      className="overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm bg-sand/40 px-5 py-3 sm:px-6">
        <div
          role="group"
          aria-label="Filter your bookings"
          className="flex min-w-0 flex-1 flex-wrap gap-1.5"
        >
          {clientBookingTabOptions.map((tab) => {
            const active = tab.value === activeTab;
            const count = counts[tab.value];
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={active}
                onClick={() => onTabChange(tab.value)}
                className={cn(
                  'inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55',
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
          title={emptyCopy.title}
          description={emptyCopy.description}
          actionLabel={activeTab === 'upcoming' ? 'Book session' : undefined}
          actionTo={activeTab === 'upcoming' ? '/book' : undefined}
        />
      ) : (
        <>
          <ClientBookingsLedgerTable
            bookings={bookings}
            onOpenBooking={onOpenBooking}
          />
          <ClientBookingsLedgerCards
            bookings={bookings}
            onOpenBooking={onOpenBooking}
          />
        </>
      )}

      {onPageChange && (
        <PaginationControls
          meta={meta}
          isFetching={isFetching}
          onPageChange={onPageChange}
        />
      )}
    </section>
  );
}
