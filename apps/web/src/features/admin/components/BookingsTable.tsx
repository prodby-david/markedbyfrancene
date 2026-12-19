import { CalendarCheck } from 'lucide-react';
import { PortalEmptyState } from '../../../shared/ui/PortalEmptyState';
import type { BookingsTableProps } from '../types/adminBookings.types';
import { BookingsDesktopTable } from './bookings/BookingsDesktopTable';
import { BookingsMobileList } from './bookings/BookingsMobileList';

export function BookingsTable({
  bookings,
  onInspectBooking,
}: BookingsTableProps) {
  if (bookings.length === 0) {
    return (
      <PortalEmptyState
        compact
        framed={false}
        icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
        title="No bookings to display"
        description="Client reservations matching this view will appear here once submitted."
      />
    );
  }

  return (
    <>
      <BookingsDesktopTable
        bookings={bookings}
        onInspectBooking={onInspectBooking}
      />
      <BookingsMobileList
        bookings={bookings}
        onInspectBooking={onInspectBooking}
      />
    </>
  );
}
