import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalModal } from '../../../../shared/ui/PortalModal';
import { TextareaField } from '../../../../shared/ui/TextareaField';
import type {
  DepositActionModalProps,
  DepositActionMode,
} from '../../types/adminBookings.types';
import { AdminNotice } from '../../ui/AdminNotice';

interface DepositActionFormBodyProps {
  formId: string;
  mode: DepositActionMode;
  isMutating: boolean;
  onSubmit: (mode: DepositActionMode, reason: string) => Promise<void>;
}

function DepositActionFormBody({
  formId,
  mode,
  isMutating,
  onSubmit,
}: DepositActionFormBodyProps) {
  const [reasonText, setReasonText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const isReupload = mode === 'reupload';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmed = reasonText.trim();
    if (!trimmed) {
      setFormError(
        isReupload
          ? 'Enter a clear reason so the client knows what to re-upload.'
          : 'Enter a reason before declining this reservation.',
      );
      return;
    }
    if (trimmed.length > 1000) {
      setFormError('Reason must be 1,000 characters or fewer.');
      return;
    }

    await onSubmit(mode, trimmed);
  };

  return (
    <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && <AdminNotice tone="error" message={formError} />}

      <TextareaField
        id="admin-booking-reason"
        label={
          isReupload
            ? 'Re-upload rejection reason'
            : 'Decline or cancellation reason'
        }
        rows={4}
        maxLength={1000}
        disabled={isMutating}
        value={reasonText}
        onChange={(event) => {
          setFormError(null);
          setReasonText(event.target.value);
        }}
        placeholder={
          isReupload
            ? 'Reference number is cropped off. Please upload an uncropped screenshot.'
            : 'Artist unavailable for out-of-town dispatch on this date.'
        }
        required
      />
    </form>
  );
}

export function DepositActionModal({
  isOpen,
  mode,
  booking,
  isMutating,
  onSubmit,
  onCancel,
}: DepositActionModalProps) {
  const formId = useId();
  const isReupload = mode === 'reupload';
  const handleClose = () => {
    if (!isMutating) {
      onCancel();
    }
  };

  return (
    <PortalModal
      isOpen={isOpen}
      onClose={handleClose}
      title={isReupload ? 'Request receipt re-upload' : 'Decline reservation'}
      description={
        isReupload
          ? `Return ${booking.reference_code} to pending deposit with a renewed hold window.`
          : `Release the reserved slot for ${booking.client_name} (${booking.reference_code}).`
      }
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
            variant={isReupload ? 'accent' : 'danger'}
            size="md"
            disabled={isMutating}
          >
            {isReupload ? 'Send re-upload request' : 'Confirm decline'}
          </PortalButton>
        </div>
      }
    >
      <DepositActionFormBody
        key={`${booking.id}-${mode}`}
        formId={formId}
        mode={mode}
        isMutating={isMutating}
        onSubmit={onSubmit}
      />
    </PortalModal>
  );
}
