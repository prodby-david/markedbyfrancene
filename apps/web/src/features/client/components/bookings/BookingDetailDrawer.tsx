import { CalendarCheck } from 'lucide-react';
import { useCallback, useState } from 'react';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import { PortalModal } from '../../../../shared/ui/PortalModal';
import type { BookingDetailDrawerProps } from '../../types/clientFeature.types';
import { BookingDossierPanel } from './BookingDossierPanel';
import { BookingDossierSkeleton } from './BookingDossierSkeleton';

export function BookingDetailDrawer({
  booking,
  isLoading,
  isError,
  onRetry,
  onClose,
}: BookingDetailDrawerProps) {
  const [hasNestedModal, setHasNestedModal] = useState(false);
  const isOpen = booking !== null || isLoading || isError;

  const handleClose = useCallback(() => {
    if (hasNestedModal) {
      return;
    }
    onClose();
  }, [hasNestedModal, onClose]);

  const title = booking
    ? `Booking ${booking.reference_code}`
    : 'Booking details';
  const description = booking ? booking.service_name_snapshot : undefined;

  return (
    <PortalModal
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      description={description}
      size="xl"
    >
      {isLoading ? (
        <BookingDossierSkeleton showDetailRouteLink />
      ) : isError || !booking ? (
        <PortalEmptyState
          compact
          framed={false}
          icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
          title="Unable to load booking"
          description="Check your connection or reload to view this booking's details."
          actionLabel="Reload booking"
          onAction={onRetry}
        />
      ) : (
        <BookingDossierPanel
          key={booking.id}
          booking={booking}
          showDetailRouteLink
          onNestedModalOpenChange={setHasNestedModal}
        />
      )}
    </PortalModal>
  );
}
