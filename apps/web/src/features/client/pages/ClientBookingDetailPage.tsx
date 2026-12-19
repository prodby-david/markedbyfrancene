import { ArrowLeft, CalendarCheck } from 'lucide-react';
import { useParams } from 'react-router';
import { parseUuid } from '../../../shared/lib/validation';
import { PortalButtonLink } from '../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../shared/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../shared/ui/PortalPageHeader';
import { BookingDossierPanel } from '../components/bookings/BookingDossierPanel';
import { BookingDossierSkeleton } from '../components/bookings/BookingDossierSkeleton';
import { useClientBookingDetailQuery } from '../hooks/useClientBookingsQuery';

export function ClientBookingDetailPage() {
  const { id } = useParams();
  const bookingId = parseUuid(id);

  const { data, isLoading, isError, refetch } =
    useClientBookingDetailQuery(bookingId);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title={data ? `Booking ${data.reference_code}` : 'Booking details'}
        description="Manage deposit proof uploads, private look inspiration photos, and booking cancellations."
        actions={
          <PortalButtonLink to="/bookings" variant="secondary" size="sm">
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            <span>Back to bookings</span>
          </PortalButtonLink>
        }
      />

      {bookingId === null ? (
        <PortalEmptyState
          icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
          title="Invalid booking link"
          description="Return to your bookings overview to select a reservation."
          actionLabel="Go to My bookings"
          actionTo="/bookings"
        />
      ) : isLoading ? (
        <section className="mx-auto w-full min-w-0 max-w-3xl overflow-hidden rounded-lg border border-border-warm bg-cream p-4 sm:p-6">
          <BookingDossierSkeleton />
        </section>
      ) : isError || !data ? (
        <PortalEmptyState
          icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
          title="Unable to load booking details"
          description="Check your connection or reload once the booking endpoint is active."
          actionLabel="Reload booking"
          onAction={() => {
            void refetch();
          }}
        />
      ) : (
        <section className="mx-auto w-full min-w-0 max-w-3xl overflow-hidden rounded-lg border border-border-warm bg-cream p-4 sm:p-6">
          <BookingDossierPanel key={data.id} booking={data} />
        </section>
      )}
    </div>
  );
}
