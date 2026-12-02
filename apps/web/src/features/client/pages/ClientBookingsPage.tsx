import { CalendarCheck, Mail } from 'lucide-react';
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { PortalButton, PortalButtonLink } from '../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../components/ui/PortalPageHeader';
import { Skeleton } from '../../../components/ui/Skeleton';
import { useAuthUser } from '../../../hooks/useAuthUser';
import { parseUuid } from '../../../lib/validation';
import type { ClientBookingStatusBucket } from '../../../types/client.types';
import { BookingDetailDrawer } from '../components/bookings/BookingDetailDrawer';
import { ClientBookingsLedger } from '../components/bookings/ClientBookingsLedger';
import { ClientLoyaltySummaryCard } from '../components/bookings/ClientLoyaltySummaryCard';
import { NextAppointmentDossier } from '../components/bookings/NextAppointmentDossier';
import {
  useClientBookingDetailQuery,
  useClientBookingsQuery,
} from '../hooks/useClientBookings';
import { useClientLoyaltyQuery } from '../hooks/useClientLoyalty';
import { useClientAccountMutations } from '../hooks/useClientUser';
import { getBookingBucket, getPriorityBooking } from '../utils/clientBookings';

function parseTabParam(raw: string | null): ClientBookingStatusBucket | null {
  if (raw === 'action' || raw === 'upcoming' || raw === 'past') {
    return raw;
  }
  return null;
}

export function ClientBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: user } = useAuthUser();
  const { resendVerificationMutation } = useClientAccountMutations();

  const {
    data: bookings = [],
    isLoading: bookingsLoading,
    isError: bookingsError,
    refetch: refetchBookings,
  } = useClientBookingsQuery();
  const {
    data: loyalty,
    isLoading: loyaltyLoading,
    isError: loyaltyError,
    refetch: refetchLoyalty,
  } = useClientLoyaltyQuery();

  const counts = useMemo<Record<ClientBookingStatusBucket, number>>(() => {
    const result = { action: 0, upcoming: 0, past: 0 };
    for (const booking of bookings) {
      result[getBookingBucket(booking.status)] += 1;
    }
    return result;
  }, [bookings]);

  const urlTab = parseTabParam(searchParams.get('tab'));
  const activeTab: ClientBookingStatusBucket =
    urlTab ??
    (counts.action > 0 ? 'action' : counts.upcoming > 0 ? 'upcoming' : 'action');

  const activeBookingId = parseUuid(searchParams.get('booking'));

  const listMatchedBooking = useMemo(
    () => bookings.find((item) => item.id === activeBookingId) ?? null,
    [activeBookingId, bookings],
  );
  const detailQuery = useClientBookingDetailQuery(
    activeBookingId && !listMatchedBooking ? activeBookingId : null,
  );
  const drawerBooking = listMatchedBooking ?? detailQuery.data ?? null;

  const setActiveTab = useCallback(
    (tab: ClientBookingStatusBucket) => {
      const next = new URLSearchParams(searchParams);
      next.set('tab', tab);
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const openBookingDrawer = useCallback(
    (bookingId: string) => {
      const next = new URLSearchParams(searchParams);
      next.set('booking', bookingId);
      setSearchParams(next);
    },
    [searchParams, setSearchParams],
  );

  const closeBookingDrawer = useCallback(() => {
    const next = new URLSearchParams(searchParams);
    next.delete('booking');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const priorityBooking = useMemo(
    () => getPriorityBooking(bookings),
    [bookings],
  );

  const filteredBookings = useMemo(
    () =>
      bookings.filter(
        (booking) => getBookingBucket(booking.status) === activeTab,
      ),
    [activeTab, bookings],
  );

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="My bookings"
        description="Track reservations, submit downpayment receipts, upload look inspiration photos, and manage schedules in Asia/Manila time."
        actions={
          <PortalButtonLink to="/book" variant="primary" size="md">
            Book session
          </PortalButtonLink>
        }
      />

      {user && !user.email_verified_at && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-champagne bg-sand/55 px-4 py-3 text-sm text-espresso"
        >
          <div className="flex items-center gap-2.5">
            <Mail
              className="h-4 w-4 shrink-0 text-rosewood"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm">
              Verify your email address before placing a final reservation hold.
            </p>
          </div>
          <PortalButton
            variant="secondary"
            size="sm"
            disabled={resendVerificationMutation.isPending}
            onClick={() => resendVerificationMutation.mutate()}
          >
            Resend verification link
          </PortalButton>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="min-w-0 space-y-6 xl:col-span-8">
          {bookingsLoading ? (
            <div className="space-y-6">
              <Skeleton className="h-44 w-full" />
              <Skeleton className="h-72 w-full" />
            </div>
          ) : bookingsError ? (
            <PortalEmptyState
              icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
              title="Unable to load your bookings right now"
              description="Once signed in with the Laravel reservations endpoint running, your appointments and receipts appear here."
              actionLabel="Retry"
              onAction={() => {
                void refetchBookings();
              }}
            />
          ) : (
            <>
              <NextAppointmentDossier
                booking={priorityBooking}
                onOpenBooking={openBookingDrawer}
              />

              <ClientBookingsLedger
                bookings={filteredBookings}
                activeTab={activeTab}
                counts={counts}
                onTabChange={setActiveTab}
                onOpenBooking={openBookingDrawer}
              />
            </>
          )}
        </div>

        <div className="min-w-0 xl:col-span-4">
          <ClientLoyaltySummaryCard
            loyalty={loyalty}
            isLoading={loyaltyLoading}
            isError={loyaltyError}
            onRetry={() => {
              void refetchLoyalty();
            }}
          />
        </div>
      </div>

      <BookingDetailDrawer
        booking={activeBookingId ? drawerBooking : null}
        isLoading={Boolean(activeBookingId) && !listMatchedBooking && detailQuery.isLoading}
        isError={Boolean(activeBookingId) && !listMatchedBooking && detailQuery.isError}
        onRetry={() => {
          void detailQuery.refetch();
        }}
        onClose={closeBookingDrawer}
      />
    </div>
  );
}
