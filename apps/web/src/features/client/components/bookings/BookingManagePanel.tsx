import { CalendarClock } from 'lucide-react';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import { useBookingManagePanel } from '../../hooks/useBookingManagePanel';
import type { BookingManagePanelProps } from '../../types/clientBookings.types';
import { BookingCancelModal } from './BookingCancelModal';

export function BookingManagePanel({
  booking,
  isMutating,
  panelMode,
  onChangeMode,
  onCancel,
}: BookingManagePanelProps) {
  const {
    cancelReason,
    setCancelReason,
    eligibility,
    setMode,
    closeModal,
    confirmCancel,
  } = useBookingManagePanel({
    booking,
    panelMode,
    onChangeMode,
    onCancel,
  });

  return (
    <div className="space-y-3 py-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-sans text-sm font-semibold text-espresso">
          Cancellation &amp; changes
        </h3>
      </div>

      {!eligibility.canCancel ? (
        <div className="rounded-md bg-sand/35">
          <PortalEmptyState
            compact
            framed={false}
            icon={<CalendarClock className="h-4 w-4" aria-hidden="true" />}
            title="Cancellation unavailable"
            description={
              eligibility.reason ??
              'This reservation can no longer be cancelled online. Message Francene directly for urgent updates.'
            }
          />
        </div>
      ) : (
        <>
          <p className="rounded-md bg-sand/50 px-3.5 py-2.5 text-xs text-taupe">
            {eligibility.reason ??
              'Need a different schedule? Message Francene directly or cancel this reservation outside the 48-hour confirmed cutoff.'}
          </p>

          <div className="flex flex-wrap gap-2">
            <PortalButton
              variant="danger"
              size="sm"
              disabled={isMutating}
              onClick={() => setMode('cancel')}
            >
              Cancel booking
            </PortalButton>
          </div>
        </>
      )}

      <BookingCancelModal
        bookingId={booking.id}
        isOpen={panelMode === 'cancel' && eligibility.canCancel}
        isMutating={isMutating}
        cancelReason={cancelReason}
        onChangeReason={setCancelReason}
        onClose={closeModal}
        onConfirmCancel={confirmCancel}
      />
    </div>
  );
}
