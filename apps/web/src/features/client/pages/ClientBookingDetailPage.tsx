import { ArrowLeft, CalendarCheck } from 'lucide-react';
import { useParams } from 'react-router';
import { PortalButtonLink } from '../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../components/ui/PortalPageHeader';
import { Skeleton } from '../../../components/ui/Skeleton';
import { parseUuid } from '../../../lib/validation';
import { BookingDossierPanel } from '../components/bookings/BookingDossierPanel';
import { useClientBookingDetailQuery } from '../hooks/useClientBookings';

export function ClientBookingDetailPage() {
  const { id } = useParams();
  const bookingId = parseUuid(id);

  const { data, isLoading, isError, refetch } =
    useClientBookingDetailQuery(bookingId);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title={data ? `Booking ${data.reference_code}` : 'Booking details'}
        description="Manage deposit proof uploads, private look inspiration photos, reschedule requests, and verified reviews."
        actions={
          <PortalButtonLink to="/bookings" variant="secondary" size="sm">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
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
        <div className="space-y-4">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : isError || !data ? (
        <PortalEmptyState
          icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
          title="Unable to load booking details"
          description="Check your connection or retry once the booking endpoint is active."
          actionLabel="Retry"
          onAction={() => {
            void refetch();
          }}
        />
      ) : (
        <section className="mx-auto max-w-3xl overflow-hidden rounded-lg border border-border-warm bg-cream p-5 sm:p-6">
          <BookingDossierPanel key={data.id} booking={data} />
        </section>
      )}
    </div>
  );
}
