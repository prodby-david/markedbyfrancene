import { Clock, RotateCcw, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { formatPhpFromCentavos } from '../../../../shared/lib/currency';
import {
  formatManilaDate,
  formatManilaTimeRange,
} from '../../../../shared/lib/datetime';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import { useHoldCountdown } from '../../hooks/useHoldCountdown';
import { useValidatedFileInput } from '../../hooks/useValidatedFileInput';
import type { BookPaymentStepProps } from '../../types/clientBookWizard.types';
import { validateDepositFile } from '../../utils/clientValidation';
import { DepositPaymentDetailsCard } from '../bookings/DepositPaymentDetailsCard';
import { DepositProofFormFields } from '../bookings/DepositProofFormFields';

export function BookPaymentStep({
  booking,
  isSubmittingDeposit,
  isCancellingHold,
  onSubmitDeposit,
  onCancelHold,
  onPickDifferentSlot,
}: BookPaymentStepProps) {
  const [paymentReference, setPaymentReference] = useState('');
  const countdown = useHoldCountdown(booking.hold_expires_at);
  const {
    selectedFile,
    validationError,
    setValidationError,
    fileInputRef,
    handleFileChange,
    resetFileInput,
  } = useValidatedFileInput({
    validate: validateDepositFile,
  });

  const isBusy = isSubmittingDeposit || isCancellingHold;
  const formId = `checkout-payment-form-${booking.id}`;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBusy || countdown.isExpired) {
      return;
    }
    setValidationError(null);
    if (!paymentReference.trim()) {
      setValidationError(
        'Enter your bank or e-wallet transfer reference number.',
      );
      return;
    }
    if (!selectedFile) {
      setValidationError('Select your receipt screenshot or PDF file first.');
      return;
    }
    try {
      await onSubmitDeposit({
        file: selectedFile,
        paymentReference: paymentReference.trim(),
      });
      setPaymentReference('');
      resetFileInput();
    } catch {
      return;
    }
  };

  if (countdown.isExpired) {
    return (
      <section
        aria-label="Checkout lock expired"
        className="overflow-hidden rounded-lg border border-border-warm bg-cream"
      >
        <PortalEmptyState
          icon={<Clock className="h-4 w-4" aria-hidden="true" />}
          title="15-minute checkout lock expired"
          description="Your unpaid checkout hold timed out and the slot has been released for other clients. Pick an open schedule to try again."
          actionLabel="Pick a new time slot"
          onAction={onPickDifferentSlot}
        />
      </section>
    );
  }

  return (
    <section
      aria-label="Upload 50% deposit payment"
      className="divide-y divide-border-warm overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 bg-sand/45 p-4 sm:p-5">
        <div className="min-w-0 space-y-1">
          <p className="font-mono text-xs font-semibold text-rosewood tabular-nums">
            {booking.reference_code}
          </p>
          <h2 className="font-sans text-base font-semibold text-espresso">
            Complete your 50% downpayment
          </h2>
          <p className="text-xs text-taupe tabular-nums">
            {booking.service_name_snapshot} ·{' '}
            {formatManilaDate(booking.start_at)},{' '}
            {formatManilaTimeRange(booking.start_at, booking.end_at)}
          </p>
        </div>

        <div
          role="status"
          aria-live="polite"
          className="inline-flex shrink-0 items-center gap-2 rounded-md border border-rosewood/30 bg-blush-100/75 px-3 py-2 text-xs font-semibold text-rosewood tabular-nums"
        >
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {countdown.label
              ? `Lock expires in ${countdown.label}`
              : '15-minute checkout lock active'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 bg-cream p-4 text-xs sm:grid-cols-2 sm:p-5 tabular-nums">
        <div className="rounded-md bg-sand/45 p-3">
          <p className="text-taupe">Server-confirmed 50% deposit due now</p>
          <p className="mt-1 text-lg font-semibold text-rosewood">
            {formatPhpFromCentavos(booking.deposit_required_centavos)}
          </p>
        </div>
        <div className="rounded-md bg-sand/45 p-3">
          <p className="text-taupe">Estimated total (incl. travel est.)</p>
          <p className="mt-1 text-lg font-semibold text-espresso">
            {formatPhpFromCentavos(booking.total_centavos)}
          </p>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <DepositPaymentDetailsCard payment={booking.deposit_payment} />
      </div>

      <div className="p-4 sm:p-5">
        <DepositProofFormFields
          formId={formId}
          referenceFieldId={`checkout-deposit-ref-${booking.id}`}
          paymentReference={paymentReference}
          selectedFile={selectedFile}
          fileInputRef={fileInputRef}
          validationError={validationError}
          isSubmitting={isBusy}
          onChangeReference={setPaymentReference}
          onSelectFile={handleFileChange}
          onSubmit={handleSubmit}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-sand/35 p-4 sm:p-5">
        <PortalButton
          variant="secondary"
          size="sm"
          disabled={isBusy}
          onClick={() => {
            void onCancelHold();
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {isCancellingHold
              ? 'Releasing slot…'
              : 'Cancel hold & pick a different slot'}
          </span>
        </PortalButton>

        <PortalButton
          type="submit"
          form={formId}
          variant="accent"
          size="md"
          disabled={isBusy}
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>
            {isSubmittingDeposit
              ? 'Uploading receipt…'
              : 'Submit deposit receipt'}
          </span>
        </PortalButton>
      </div>
    </section>
  );
}
