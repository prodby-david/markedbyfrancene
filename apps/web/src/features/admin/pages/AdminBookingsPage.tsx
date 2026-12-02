import { CalendarCheck, Search } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../components/ui/PortalPageHeader';
import { Skeleton } from '../../../components/ui/Skeleton';
import { parseUuid } from '../../../lib/validation';
import type { BookingStatus } from '../../../types/booking.types';
import { AdminFilterPills } from '../components/AdminFilterPills';
import { BookingsTable } from '../components/BookingsTable';
import { BookingVerificationDrawer } from '../components/BookingVerificationDrawer';
import { bookingStatusFilterOptions } from '../data/adminNavigation';
import { useAdminBookingsQuery } from '../hooks/useAdminBookings';
import { useAdminLoyaltyQuery } from '../hooks/useAdminLoyalty';
import { useBookingDrawerActions } from '../hooks/useBookingDrawerActions';

export function AdminBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>(
    'all',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(
    null,
  );

  const activeSelectedBookingId =
    selectedBookingId ?? parseUuid(searchParams.get('inspect'));

  const clearSelectedBooking = useCallback(() => {
    setSelectedBookingId(null);
    if (searchParams.has('inspect')) {
      const next = new URLSearchParams(searchParams);
      next.delete('inspect');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const { data: allBookings = [] } = useAdminBookingsQuery();
  const {
    data: bookings = [],
    isLoading,
    isError,
    refetch,
  } = useAdminBookingsQuery({
    status: statusFilter,
    search: searchQuery,
  });
  const { data: loyalty } = useAdminLoyaltyQuery();

  const drawerProps = useBookingDrawerActions(
    allBookings,
    activeSelectedBookingId,
    loyalty,
    clearSelectedBooking,
  );

  const statusCounts = useMemo(() => {
    const map = new Map<string, number>();
    map.set('all', allBookings.length);
    for (const booking of allBookings) {
      map.set(booking.status, (map.get(booking.status) ?? 0) + 1);
    }
    return map;
  }, [allBookings]);

  const visibleStatusOptions = useMemo(() => {
    const coreStatuses = new Set<BookingStatus | 'all'>([
      'all',
      'pending_verification',
      'pending_deposit',
      'confirmed',
      'completed',
    ]);
    return bookingStatusFilterOptions.filter(
      (option) =>
        coreStatuses.has(option.value) ||
        option.value === statusFilter ||
        (statusCounts.get(option.value) ?? 0) > 0,
    );
  }, [statusCounts, statusFilter]);

  const hasActiveFilters =
    statusFilter !== 'all' || searchQuery.trim().length > 0;

  return (
    <div className="space-y-7">
      <PortalPageHeader
        title="Bookings"
        description="Check client payment screenshots, move appointment dates, and mark sessions finished."
      />

      {isError ? (
        <PortalEmptyState
          icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
          title="Can't load bookings right now"
          description="Check your internet connection and tap Try again."
          actionLabel="Try again"
          onAction={() => {
            void refetch();
          }}
        />
      ) : isLoading ? (
        <section
          aria-label="Loading bookings"
          className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream"
        >
          <div className="space-y-3 p-4 sm:p-5">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        </section>
      ) : allBookings.length === 0 ? (
        <PortalEmptyState
          icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
          title="No client bookings yet"
          description="When a client books a makeup session and sends their downpayment screenshot, it will appear right here for you to review and approve."
          actionLabel="Set working hours"
          actionTo="/admin/schedule"
        />
      ) : (
        <section
          aria-label="Bookings list"
          className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream"
        >
          <div className="space-y-3 border-b border-border-warm/75 bg-cream p-4 sm:px-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full max-w-md">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe"
                  aria-hidden="true"
                />
                <label htmlFor="admin-bookings-search" className="sr-only">
                  Search bookings by client name, booking code, or service
                </label>
                <input
                  id="admin-bookings-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search client name, booking code, or service"
                  className="h-10 w-full rounded-md border border-border-warm bg-cream pl-9 pr-4 text-base text-espresso caret-rosewood placeholder:text-taupe active:border-rosewood focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55 sm:text-sm"
                />
              </div>
              <p className="text-xs font-medium text-taupe tabular-nums">
                Showing {bookings.length} of {allBookings.length} bookings
              </p>
            </div>

            <AdminFilterPills
              ariaLabel="Filter bookings by status"
              options={visibleStatusOptions}
              activeValue={statusFilter}
              onChange={setStatusFilter}
              getCount={(value) => statusCounts.get(value) ?? 0}
            />
          </div>

          {bookings.length === 0 && hasActiveFilters ? (
            <PortalEmptyState
              framed={false}
              icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
              title="No bookings match your search"
              description="Try a different client name, or clear your filter to see every booking."
              actionLabel="Show all bookings"
              onAction={() => {
                setStatusFilter('all');
                setSearchQuery('');
              }}
            />
          ) : (
            <BookingsTable
              bookings={bookings}
              onInspectBooking={(booking) => setSelectedBookingId(booking.id)}
            />
          )}
        </section>
      )}

      <BookingVerificationDrawer {...drawerProps} />
    </div>
  );
}
