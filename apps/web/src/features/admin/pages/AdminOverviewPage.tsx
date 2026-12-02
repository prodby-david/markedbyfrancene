import { useCallback, useState } from 'react';
import { PortalButton } from '../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../components/ui/PortalPageHeader';
import { Skeleton } from '../../../components/ui/Skeleton';
import { formatPhpFromCentavos } from '../../../lib/currency';
import { formatManilaStartTime } from '../../../lib/datetime';
import { AdminSetupChecklist } from '../components/AdminSetupChecklist';
import { AdminStatStrip } from '../components/AdminStatStrip';
import { BookingVerificationDrawer } from '../components/BookingVerificationDrawer';
import { OverviewLoyaltyCard } from '../components/OverviewLoyaltyCard';
import { OverviewNextSessionPanel } from '../components/OverviewNextSessionPanel';
import { OverviewOperationsQueue } from '../components/OverviewOperationsQueue';
import { ArtistWeekRunSheet } from '../components/ArtistWeekRunSheet';
import { useAdminBookingsQuery } from '../hooks/useAdminBookings';
import {
  useAdminLoyaltyMutations,
  useAdminLoyaltyQuery,
} from '../hooks/useAdminLoyalty';
import { useAdminOverviewStats } from '../hooks/useAdminOverviewStats';
import { useAdminPortfolio } from '../hooks/useAdminPortfolio';
import { useAdminSchedule } from '../hooks/useAdminSchedule';
import { useAdminServices } from '../hooks/useAdminServices';
import { useBookingDrawerActions } from '../hooks/useBookingDrawerActions';
import type { OverviewQueueTab } from '../types/adminFeature.types';

export function AdminOverviewPage() {
  const {
    data: bookings = [],
    isLoading,
    isError,
    refetch,
  } = useAdminBookingsQuery();
  const {
    data: schedule,
    isError: isScheduleError,
    refetch: refetchSchedule,
  } = useAdminSchedule();
  const {
    data: loyalty,
    isError: isLoyaltyError,
    refetch: refetchLoyalty,
  } = useAdminLoyaltyQuery();
  const { data: services = [] } = useAdminServices();
  const { data: portfolioItems = [] } = useAdminPortfolio();
  const loyaltyMutations = useAdminLoyaltyMutations();
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(
    null,
  );
  const [selectedQueueTab, setSelectedQueueTab] =
    useState<OverviewQueueTab | null>(null);

  const closeDrawer = useCallback(() => {
    setSelectedBookingId(null);
  }, []);

  const drawerProps = useBookingDrawerActions(
    bookings,
    selectedBookingId,
    loyalty,
    closeDrawer,
  );

  const {
    greeting,
    todayLabel,
    pendingVerification,
    pendingDepositsCentavos,
    todaysAgenda,
    upcomingConfirmed,
    upcomingTotalCentavos,
    confirmedDepositsCentavos,
    settledDepositsCount,
    nextSession,
    weekRunSheet,
    hasConfiguredSchedule,
  } = useAdminOverviewStats(bookings, schedule);

  const resolvedQueueTab: OverviewQueueTab =
    selectedQueueTab ?? (pendingVerification.length > 0 ? 'pending' : 'today');

  const hasServices = services.length > 0;
  const hasPortfolio = portfolioItems.length > 0;
  const showSetupChecklist =
    bookings.length === 0 &&
    (!hasServices || !hasConfiguredSchedule || !hasPortfolio);

  const deskReadinessNote =
    isLoading || isError
      ? `${todayLabel}`
      : pendingVerification.length > 0
        ? `${todayLabel} · ${pendingVerification.length} ${pendingVerification.length === 1 ? 'payment screenshot' : 'payment screenshots'} to check`
        : todaysAgenda.length > 0
          ? `${todayLabel} · ${todaysAgenda.length} ${todaysAgenda.length === 1 ? 'appointment' : 'appointments'} today`
          : `${todayLabel} · All caught up`;

  return (
    <div className="space-y-7">
      <PortalPageHeader
        title="Overview"
        description={`${greeting}, Francene. ${deskReadinessNote}`}
        actions={
          pendingVerification.length > 0 ? (
            <PortalButton
              variant="primary"
              size="sm"
              onClick={() => setSelectedBookingId(pendingVerification[0].id)}
            >
              Check next payment
            </PortalButton>
          ) : undefined
        }
      />

      {isError ? (
        <PortalEmptyState
          title="Can't load your artist desk right now"
          description="Check your internet connection and tap Try again to refresh your appointments."
          actionLabel="Try again"
          onAction={() => {
            void refetch();
          }}
        />
      ) : isLoading ? (
        <div className="space-y-7">
          <div className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream">
            <div className="grid grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="space-y-2.5 border-b border-r border-border-warm/75 px-5 py-4 last:border-r-0 lg:border-b-0"
                >
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-7 w-16" />
                  <Skeleton className="h-3 w-28" />
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <Skeleton className="h-96 w-full rounded-lg xl:col-span-8" />
            <Skeleton className="h-96 w-full rounded-lg xl:col-span-4" />
          </div>
        </div>
      ) : (
        <>
          {showSetupChecklist && (
            <AdminSetupChecklist
              hasServices={hasServices}
              hasSchedule={hasConfiguredSchedule}
              hasPortfolio={hasPortfolio}
            />
          )}

          <AdminStatStrip
            ariaLabel="Artist desk summary"
            items={[
              {
                label: 'Payments to check',
                value: pendingVerification.length,
                hint:
                  pendingVerification.length > 0
                    ? `${formatPhpFromCentavos(pendingDepositsCentavos)} waiting`
                    : 'Nothing waiting',
                accent: pendingVerification.length > 0,
              },
              {
                label: "Today's appointments",
                value: todaysAgenda.length,
                hint: todaysAgenda[0]
                  ? `Next at ${formatManilaStartTime(todaysAgenda[0].start_at)}`
                  : 'No clients today',
              },
              {
                label: 'Upcoming bookings',
                value: upcomingConfirmed.length,
                hint:
                  upcomingConfirmed.length > 0
                    ? `${formatPhpFromCentavos(upcomingTotalCentavos)} total`
                    : 'Ready for new bookings',
              },
              {
                label: 'Confirmed deposits',
                value: formatPhpFromCentavos(confirmedDepositsCentavos),
                hint:
                  settledDepositsCount > 0
                    ? `${settledDepositsCount} ${settledDepositsCount === 1 ? 'booking' : 'bookings'} confirmed`
                    : 'No deposits yet',
              },
            ]}
          />

          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
            <div className="min-w-0 space-y-5 xl:col-span-8">
              <OverviewOperationsQueue
                pendingVerification={pendingVerification}
                todaysAgenda={todaysAgenda}
                upcomingConfirmed={upcomingConfirmed}
                activeTab={resolvedQueueTab}
                onTabChange={setSelectedQueueTab}
                onInspect={setSelectedBookingId}
              />

              <ArtistWeekRunSheet
                days={weekRunSheet}
                hasConfiguredSchedule={hasConfiguredSchedule}
                isError={isScheduleError}
                onRetry={() => {
                  void refetchSchedule();
                }}
                onInspectBooking={(booking) => setSelectedBookingId(booking.id)}
              />
            </div>

            <div className="min-w-0 space-y-5 xl:sticky xl:top-20 xl:col-span-4">
              <OverviewNextSessionPanel
                booking={nextSession}
                onInspect={setSelectedBookingId}
              />

              <OverviewLoyaltyCard
                clients={loyalty?.clients ?? []}
                requiredCompletedBookings={
                  loyalty?.policy.required_completed_bookings ?? 5
                }
                isMutating={loyaltyMutations.isMutating}
                isError={isLoyaltyError}
                onRetry={() => {
                  void refetchLoyalty();
                }}
                onIssueCoupon={async (payload) => {
                  await loyaltyMutations.issueCouponMutation.mutateAsync(
                    payload,
                  );
                }}
              />
            </div>
          </div>
        </>
      )}

      <BookingVerificationDrawer {...drawerProps} />
    </div>
  );
}
