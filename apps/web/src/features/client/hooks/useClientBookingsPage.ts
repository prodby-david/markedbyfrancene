import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useAuthUser } from '../../../shared/hooks/useAuthUser';
import { parseUuid } from '../../../shared/lib/validation';
import type { ClientBookingStatusBucket } from '../../../shared/types/client.types';
import {
  getBookingBucket,
  getClientFirstName,
  getPriorityBooking,
  parseTabParam,
} from '../utils/clientBookings';
import {
  useClientBookingDetailQuery,
  useClientBookingsQuery,
} from './useClientBookingsQuery';
import { useClientOnboarding } from './useClientOnboarding';
import { useClientAccountMutations } from './useClientUser';

export function useClientBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: user } = useAuthUser();
  const { resendVerificationMutation } = useClientAccountMutations();
  const { isDismissed: isOnboardingDismissed, dismiss: dismissOnboarding } =
    useClientOnboarding(user?.id);

  const [page, setPage] = useState(1);

  const {
    data: bookingsPage,
    isLoading: bookingsLoading,
    isFetching: bookingsFetching,
    isError: bookingsError,
    refetch: refetchBookingsQuery,
  } = useClientBookingsQuery({ page, per_page: 50 });

  const bookings = useMemo(
    () => bookingsPage?.data ?? [],
    [bookingsPage?.data],
  );
  const bookingsMeta = bookingsPage?.meta;

  const counts = useMemo<Record<ClientBookingStatusBucket, number>>(() => {
    const result: Record<ClientBookingStatusBucket, number> = {
      action: 0,
      upcoming: 0,
      past: 0,
    };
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

  const detailQuery = useClientBookingDetailQuery(activeBookingId);

  const drawerBooking = activeBookingId
    ? (detailQuery.data ?? listMatchedBooking ?? null)
    : null;
  const isDrawerLoading =
    Boolean(activeBookingId) && !drawerBooking && detailQuery.isLoading;
  const isDrawerError =
    Boolean(activeBookingId) && !drawerBooking && detailQuery.isError;

  const setActiveTab = useCallback(
    (tab: ClientBookingStatusBucket) => {
      setPage(1);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('tab', tab);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const openBookingDrawer = useCallback(
    (bookingId: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set('booking', bookingId);
        return next;
      });
    },
    [setSearchParams],
  );

  const closeBookingDrawer = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('booking');
        return next;
      },
      { replace: true },
    );
  }, [setSearchParams]);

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

  const firstName = getClientFirstName(user?.name);
  const isEmailVerified = Boolean(user?.email_verified_at);
  const showOnboardingCard =
    !bookingsLoading &&
    !bookingsError &&
    bookings.length === 0 &&
    !isOnboardingDismissed;
  const showEmailVerificationBanner =
    Boolean(user) && !isEmailVerified && !showOnboardingCard;
  const pageTitle =
    showOnboardingCard || !firstName
      ? 'My bookings'
      : `Welcome back, ${firstName}`;

  const resendVerification = useCallback(() => {
    resendVerificationMutation.mutate();
  }, [resendVerificationMutation]);

  const refetchBookings = useCallback(() => {
    void refetchBookingsQuery();
  }, [refetchBookingsQuery]);

  const refetchDrawerBooking = useCallback(() => {
    void detailQuery.refetch();
  }, [detailQuery]);

  return {
    firstName,
    pageTitle,
    isEmailVerified,
    showOnboardingCard,
    showEmailVerificationBanner,
    isResendingVerification: resendVerificationMutation.isPending,
    resendVerification,
    dismissOnboarding,
    bookingsLoading,
    bookingsFetching,
    bookingsError,
    bookingsMeta,
    setPage,
    refetchBookings,
    priorityBooking,
    filteredBookings,
    activeTab,
    counts,
    setActiveTab,
    drawerBooking,
    isDrawerLoading,
    isDrawerError,
    openBookingDrawer,
    closeBookingDrawer,
    refetchDrawerBooking,
  };
}
