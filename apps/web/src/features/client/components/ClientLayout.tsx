import { Outlet, ScrollRestoration } from 'react-router';
import { useClientBookingsQuery } from '../hooks/useClientBookings';
import { getBookingBucket } from '../utils/clientBookings';
import { ClientMobileBottomNav } from './ClientMobileBottomNav';
import { ClientTopBar } from './ClientTopBar';

export function ClientLayout() {
  const { data: bookings = [] } = useClientBookingsQuery();
  const actionNeededCount = bookings.filter(
    (booking) => getBookingBucket(booking.status) === 'action',
  ).length;

  return (
    <div className="flex min-h-screen flex-col bg-sand/35 text-espresso">
      <a
        href="#client-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-espresso focus:px-4 focus:py-2 focus:text-sm focus:text-cream"
      >
        Skip to client portal
      </a>

      <ClientTopBar actionNeededCount={actionNeededCount} />

      <main
        id="client-main-content"
        className="mx-auto w-full max-w-[78rem] flex-1 scroll-pt-16 px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-12"
      >
        <Outlet />
      </main>

      <ClientMobileBottomNav actionNeededCount={actionNeededCount} />
      <ScrollRestoration />
    </div>
  );
}
