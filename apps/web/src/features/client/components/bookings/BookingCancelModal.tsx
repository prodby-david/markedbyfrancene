import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalModal } from '../../../../shared/ui/PortalModal';
import { TextareaField } from '../../../../shared/ui/TextareaField';
import type { BookingCancelModalProps } from '../../types/clientBookings.types';

export function BookingCancelModal({
  bookingId,
  isOpen,
  isMutating,
  cancelReason,
  onChangeReason,
  onClose,
  onConfirmCancel,
}: BookingCancelModalProps) {
  return (
    <PortalModal
      isOpen={isOpen}
      onClose={() => {
        if (!isMutating) {
          onClose();
        }
      }}
      title="Cancel booking"
      description="Confirm cancellation for this reservation. You may optionally share a brief reason."
      size="sm"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <PortalButton
            variant="quiet"
            size="sm"
            disabled={isMutating}
            onClick={onClose}
          >
            Keep booking
          </PortalButton>
          <PortalButton
            variant="danger"
            size="sm"
            disabled={isMutating}
            onClick={() => {
              void onConfirmCancel();
            }}
          >
            {isMutating ? 'Cancelling…' : 'Confirm cancellation'}
          </PortalButton>
        </div>
      }
    >
      <TextareaField
        id={`cancel-reason-${bookingId}`}
        label="Cancellation reason (optional)"
        rows={3}
        maxLength={500}
        value={cancelReason}
        disabled={isMutating}
        onChange={(event) => onChangeReason(event.target.value)}
        placeholder="Share why you need to cancel this session"
      />
    </PortalModal>
  );
}
