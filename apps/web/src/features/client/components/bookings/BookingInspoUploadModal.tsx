import { ImagePlus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalFilePicker } from '../../../../shared/ui/PortalFilePicker';
import { PortalModal } from '../../../../shared/ui/PortalModal';
import { TextField } from '../../../../shared/ui/TextField';
import { useValidatedFileInput } from '../../hooks/useValidatedFileInput';
import type { BookingInspoUploadModalProps } from '../../types/clientBookings.types';
import { validateInspoFile } from '../../utils/clientValidation';

export function BookingInspoUploadModal({
  bookingId,
  currentInspoCount,
  isOpen,
  isMutating,
  onClose,
  onAttachInspo,
}: BookingInspoUploadModalProps) {
  const [caption, setCaption] = useState('');
  const {
    selectedFile,
    validationError,
    setValidationError,
    fileInputRef,
    handleFileChange,
    resetFileInput,
  } = useValidatedFileInput({
    validate: (file) => validateInspoFile(file, currentInspoCount),
  });

  const formId = `booking-inspo-form-${bookingId}`;

  const handleClose = () => {
    setValidationError(null);
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);
    if (!selectedFile) {
      setValidationError('Choose an inspiration image first.');
      return;
    }
    const error = validateInspoFile(selectedFile, currentInspoCount);
    if (error) {
      setValidationError(error);
      return;
    }
    try {
      await onAttachInspo({
        file: selectedFile,
        caption: caption.trim() || null,
      });
      setCaption('');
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
      title="Add look inspiration"
      description="Attach a private reference photo (JPEG, PNG, or WEBP, max 5 MB) with an optional note."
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
            variant="primary"
            size="sm"
            disabled={isMutating}
          >
            {isMutating ? 'Uploading…' : 'Upload inspo photo'}
          </PortalButton>
        </div>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="space-y-4">
        <PortalFilePicker
          inputRef={fileInputRef}
          accept="image/jpeg,image/png,image/webp"
          disabled={isMutating}
          onChange={handleFileChange}
          icon={
            <ImagePlus
              className="h-4 w-4 shrink-0 text-rosewood"
              aria-hidden="true"
            />
          }
          label={selectedFile ? selectedFile.name : 'Choose look photo'}
        />

        <TextField
          id={`inspo-caption-${bookingId}`}
          label="Optional note"
          maxLength={255}
          value={caption}
          disabled={isMutating}
          onChange={(event) => setCaption(event.target.value)}
          placeholder="Lip tone, soft curls, blush intensity"
        />

        {validationError && (
          <p role="alert" className="text-xs font-medium text-rosewood">
            {validationError}
          </p>
        )}
      </form>
    </PortalModal>
  );
}
