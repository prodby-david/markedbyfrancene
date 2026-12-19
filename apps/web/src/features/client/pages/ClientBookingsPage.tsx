import { CalendarCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { drawerVariants } from '../../../shared/lib/motion';
import { PortalButtonLink } from '../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../shared/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../shared/ui/PortalPageHeader';
import { BookingDetailDrawer } from '../components/bookings/BookingDetailDrawer';
import {
  ClientBookingsLedger,
  ClientBookingsLedgerSkeleton,
} from '../components/bookings/ClientBookingsLedger';
import { ClientOnboardingCard } from '../components/bookings/ClientOnboardingCard';
import { EmailVerificationBanner } from '../components/bookings/EmailVerificationBanner';
import {
  NextAppointmentDossier,
  NextAppointmentDossierSkeleton,
} from '../components/bookings/NextAppointmentDossier';
import { useClientBookingsPage } from '../hooks/useClientBookingsPage';

export function ClientBookingsPage() {
  const page = useClientBookingsPage();

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title={page.pageTitle}
        description="Track your reservations, submit downpayment receipts, upload look inspiration photos, and manage cancellations."
        actions={
          <PortalButtonLink to="/book" variant="primary" size="md">
            Book session
          </PortalButtonLink>
        }
      />

      <AnimatePresence initial={false}>
        {page.showOnboardingCard && (
          <motion.div
            key="client-onboarding-card"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={drawerVariants}
          >
            <ClientOnboardingCard
              firstName={page.firstName}
              isEmailVerified={page.isEmailVerified}
              isResendingVerification={page.isResendingVerification}
              onResendVerification={page.resendVerification}
              onDismiss={page.dismissOnboarding}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {page.showEmailVerificationBanner && (
        <EmailVerificationBanner
          isResending={page.isResendingVerification}
          onResendVerification={page.resendVerification}
        />
      )}

      <div className="grid grid-cols-1 items-stretch gap-6 2xl:grid-cols-12">
        <div className="min-w-0 2xl:col-span-12">
          {page.bookingsLoading ? (
            <NextAppointmentDossierSkeleton />
          ) : page.bookingsError ? (
            <PortalEmptyState
              icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
              title="Unable to load your bookings right now"
              description="Check your connection and reload to view your upcoming appointments and receipts."
              actionLabel="Reload bookings"
              onAction={page.refetchBookings}
            />
          ) : (
            <NextAppointmentDossier
              booking={page.priorityBooking}
              onOpenBooking={page.openBookingDrawer}
            />
          )}
        </div>
      </div>

      {page.bookingsLoading ? (
        <ClientBookingsLedgerSkeleton />
      ) : !page.bookingsError ? (
        <ClientBookingsLedger
          bookings={page.filteredBookings}
          meta={page.bookingsMeta}
          isFetching={page.bookingsFetching}
          onPageChange={page.setPage}
          activeTab={page.activeTab}
          counts={page.counts}
          onTabChange={page.setActiveTab}
          onOpenBooking={page.openBookingDrawer}
        />
      ) : null}

      <BookingDetailDrawer
        booking={page.drawerBooking}
        isLoading={page.isDrawerLoading}
        isError={page.isDrawerError}
        onRetry={page.refetchDrawerBooking}
        onClose={page.closeBookingDrawer}
      />
    </div>
  );
}
