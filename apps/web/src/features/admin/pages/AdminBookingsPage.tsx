import { CalendarCheck } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { parseUuid } from '../../../shared/lib/validation';
import type { BookingStatus } from '../../../shared/types/booking.types';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { PortalEmptyState } from '../../../shared/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../shared/ui/PortalPageHeader';
import { PortalSearchInput } from '../../../shared/ui/PortalSearchInput';
import {
  AdminBookingsSkeleton,
  AdminBookingsTableBodySkeleton,
} from '../components/bookings/AdminBookingsSkeleton';
import { BookingsTable } from '../components/BookingsTable';
import { BookingVerificationDrawer } from '../components/BookingVerificationDrawer';
import { bookingStatusFilterOptions } from '../constants/adminNavigation';
import { useAdminBookingsQuery } from '../hooks/useAdminBookings';
import { useBookingDrawerActions } from '../hooks/useBookingDrawerActions';
import { AdminFilterPills } from '../ui/AdminFilterPills';

export function AdminBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>(
    'all',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(searchQuery.trim(), 250);

  const activeSelectedBookingId = parseUuid(searchParams.get('inspect'));

  const selectBooking = useCallback(
    (bookingId: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('inspect', bookingId);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const clearSelectedBooking = useCallback(() => {
    setSearchParams(
      (prev) => {
        if (!prev.has('inspect')) {
          return prev;
        }
        const next = new URLSearchParams(prev);
        next.delete('inspect');
        return next;
      },
      { replace: true },
    );
  }, [setSearchParams]);

  const {
    data: bookingsPage,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAdminBookingsQuery({
    status: statusFilter,
    search: debouncedSearch || undefined,
    page,
    per_page: 25,
  });
  const bookings = bookingsPage?.data ?? [];
  const meta = bookingsPage?.meta;
  const totalBookingsCount = meta?.status_counts.all ?? 0;

  const drawerProps = useBookingDrawerActions(
    bookings,
    activeSelectedBookingId,
    clearSelectedBooking,
  );

  const visibleStatusOptions = useMemo(() => {
    const coreStatuses = new Set<BookingStatus | 'all'>([
      'all',
      'pending_verification',
      'pending_deposit',
      'confirmed',
      'completed',
    ]);
    const counts = meta?.status_counts;
    return bookingStatusFilterOptions.filter(
      (option) =>
        coreStatuses.has(option.value) ||
        option.value === statusFilter ||
        ((counts?.[option.value] ?? 0) > 0),
    );
  }, [meta?.status_counts, statusFilter]);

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
          description="Check your internet connection and reload your bookings."
          actionLabel="Reload bookings"
          onAction={() => {
            void refetch();
          }}
        />
      ) : isLoading && !bookingsPage ? (
        <AdminBookingsSkeleton />
      ) : totalBookingsCount === 0 && !hasActiveFilters ? (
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
          className="overflow-hidden rounded-lg border border-border-warm/70 bg-cream"
        >
          <div className="space-y-3.5 border-b border-border-warm/60 bg-cream px-4 py-4 sm:px-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <PortalSearchInput
                id="admin-bookings-search"
                label="Search bookings by client name, booking code, or service"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="Search client name, booking code, or service"
                className="w-full max-w-md"
              />
              <p className="text-xs font-medium text-taupe tabular-nums">
                Showing {bookings.length} of {meta?.total ?? bookings.length}{' '}
                bookings
              </p>
            </div>

            <AdminFilterPills
              ariaLabel="Filter bookings by status"
              options={visibleStatusOptions}
              activeValue={statusFilter}
              onChange={(nextStatus) => {
                setStatusFilter(nextStatus);
                setPage(1);
              }}
              getCount={(value) => meta?.status_counts[value] ?? 0}
            />
          </div>

          {isLoading ? (
            <AdminBookingsTableBodySkeleton />
          ) : bookings.length === 0 && hasActiveFilters ? (
            <PortalEmptyState
              framed={false}
              icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
              title="No bookings match your search"
              description="Try a different client name, or clear your filter to see every booking."
              actionLabel="Show all bookings"
              onAction={() => {
                setStatusFilter('all');
                setSearchQuery('');
                setPage(1);
              }}
            />
          ) : (
            <>
              <BookingsTable
                bookings={bookings}
                onInspectBooking={(booking) => selectBooking(booking.id)}
              />
              <PaginationControls
                meta={meta}
                isFetching={isFetching}
                onPageChange={setPage}
              />
            </>
          )}
        </section>
      )}

      <BookingVerificationDrawer {...drawerProps} />
    </div>
  );
}
