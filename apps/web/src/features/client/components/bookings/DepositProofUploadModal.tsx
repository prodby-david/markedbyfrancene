import { useState } from 'react';
import type { FormEvent } from 'react';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalModal } from '../../../../shared/ui/PortalModal';
import { useValidatedFileInput } from '../../hooks/useValidatedFileInput';
import type { DepositProofUploadModalProps } from '../../types/clientBookings.types';
import { validateDepositFile } from '../../utils/clientValidation';
import { DepositPaymentDetailsCard } from './DepositPaymentDetailsCard';
import { DepositProofFormFields } from './DepositProofFormFields';

const REUPLOAD_GUIDELINES: readonly string[] = [
  'Upload a clear 50% downpayment receipt screenshot or PDF (up to 5 MB) within your 24-hour re-upload window.',
  'Include the exact payment reference number visible on your GCash or bank receipt.',
];

export function DepositProofUploadModal({
  bookingId,
  depositPayment,
  isOpen,
  isMutating,
  onClose,
  onUploadProof,
}: DepositProofUploadModalProps) {
  const [paymentReference, setPaymentReference] = useState('');
  const {
    selectedFile,
    validationError,
    setValidationError,
    fileInputRef,
    handleFileChange: handleFileSelect,
    resetFileInput,
  } = useValidatedFileInput({
    validate: validateDepositFile,
  });

  const formId = `deposit-proof-form-${bookingId}`;

  const handleClose = () => {
    if (isMutating) {
      return;
    }
    setValidationError(null);
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isMutating) {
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
      await onUploadProof({
        file: selectedFile,
        paymentReference: paymentReference.trim(),
      });
      setPaymentReference('');
      resetFileInput();
      onClose();
    } catch {
      return;
    }
  };

  return (
    <PortalModal
      isOpen={isOpen}
      onClose={handleClose}
      title="Upload deposit receipt"
      description="Submit your 50% downpayment reference number and receipt image or PDF."
      size="md"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <PortalButton
            variant="quiet"
            size="sm"
            disabled={isMutating}
            onClick={handleClose}
          >
            Cancel
          </PortalButton>
          <PortalButton
            type="submit"
            form={formId}
            variant="accent"
            size="sm"
            disabled={isMutating}
          >
            {isMutating ? 'Uploading…' : 'Submit deposit receipt'}
          </PortalButton>
        </div>
      }
    >
      <div className="space-y-4">
        <DepositPaymentDetailsCard payment={depositPayment} compact />
        <DepositProofFormFields
          formId={formId}
          referenceFieldId={`deposit-ref-${bookingId}`}
          paymentReference={paymentReference}
          selectedFile={selectedFile}
          fileInputRef={fileInputRef}
          validationError={validationError}
          isSubmitting={isMutating}
          guidelines={REUPLOAD_GUIDELINES}
          onChangeReference={setPaymentReference}
          onSelectFile={handleFileSelect}
          onSubmit={handleSubmit}
        />
      </div>
    </PortalModal>
  );
}
