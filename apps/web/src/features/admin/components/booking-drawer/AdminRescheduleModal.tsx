import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import {
  formatManilaDate,
  formatManilaIsoDate,
  formatManilaTimeInput,
  formatManilaTimeRange,
} from '../../../../shared/lib/datetime';
import type { RescheduleBookingPayload } from '../../../../shared/types/admin.types';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalInputField } from '../../../../shared/ui/PortalInputField';
import { PortalModal } from '../../../../shared/ui/PortalModal';
import type { AdminRescheduleModalProps } from '../../types/adminBookings.types';
import { AdminNotice } from '../../ui/AdminNotice';

interface AdminRescheduleFormBodyProps {
  formId: string;
  initialDate: string;
  initialTime: string;
  isMutating: boolean;
  onSubmit: (payload: RescheduleBookingPayload) => Promise<void>;
}

function AdminRescheduleFormBody({
  formId,
  initialDate,
  initialTime,
  isMutating,
  onSubmit,
}: AdminRescheduleFormBodyProps) {
  const [rescheduleDate, setRescheduleDate] = useState(initialDate);
  const [rescheduleTime, setRescheduleTime] = useState(initialTime);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!rescheduleDate || !rescheduleTime) {
      setFormError('Select both a new date and start time.');
      return;
    }

    await onSubmit({
      date: rescheduleDate,
      start_time: rescheduleTime,
    });
  };

  return (
    <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && <AdminNotice tone="error" message={formError} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <PortalInputField
          id="admin-reschedule-date"
          label="New date"
          type="date"
          size="md"
          inputClassName="tabular-nums"
          disabled={isMutating}
          value={rescheduleDate}
          onChange={(event) => {
            setFormError(null);
            setRescheduleDate(event.target.value);
          }}
          required
        />

        <PortalInputField
          id="admin-reschedule-time"
          label="New start time"
          type="time"
          size="md"
          inputClassName="tabular-nums"
          disabled={isMutating}
          value={rescheduleTime}
          onChange={(event) => {
            setFormError(null);
            setRescheduleTime(event.target.value);
          }}
          required
        />
      </div>
    </form>
  );
}

export function AdminRescheduleModal({
  isOpen,
  booking,
  isMutating,
  onSubmit,
  onCancel,
}: AdminRescheduleModalProps) {
  const formId = useId();
  const handleClose = () => {
    if (!isMutating) {
      onCancel();
    }
  };

  return (
    <PortalModal
      isOpen={isOpen}
      onClose={handleClose}
      title="Reschedule booking"
      description={`Current schedule: ${formatManilaDate(booking.start_at)}, ${formatManilaTimeRange(booking.start_at, booking.end_at)}`}
      size="md"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <PortalButton
            variant="secondary"
            size="md"
            disabled={isMutating}
            onClick={onCancel}
          >
            Cancel
          </PortalButton>
          <PortalButton
            type="submit"
            form={formId}
            variant="primary"
            size="md"
            disabled={isMutating}
          >
            Save new slot
          </PortalButton>
        </div>
      }
    >
      <AdminRescheduleFormBody
        key={`${booking.id}-${booking.start_at}`}
        formId={formId}
        initialDate={formatManilaIsoDate(booking.start_at)}
        initialTime={formatManilaTimeInput(booking.start_at)}
        isMutating={isMutating}
        onSubmit={onSubmit}
      />
    </PortalModal>
  );
}
