import { useId } from 'react';
import type { FormEvent, RefObject } from 'react';
import { PortalFilePicker } from '../../../../shared/ui/PortalFilePicker';
import { TextField } from '../../../../shared/ui/TextField';
import { depositTransferGuidelines } from '../../constants/clientNavigation';

interface DepositProofFormFieldsProps {
  formId: string;
  referenceFieldId: string;
  paymentReference: string;
  selectedFile: File | null;
  fileInputRef: RefObject<HTMLInputElement | null>;
  validationError: string | null;
  isSubmitting: boolean;
  guidelines?: readonly string[];
  onChangeReference: (value: string) => void;
  onSelectFile: ReturnType<
    typeof import('../../hooks/useValidatedFileInput').useValidatedFileInput
  >['handleFileChange'];
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function DepositProofFormFields({
  formId,
  referenceFieldId,
  paymentReference,
  selectedFile,
  fileInputRef,
  validationError,
  isSubmitting,
  guidelines = depositTransferGuidelines,
  onChangeReference,
  onSelectFile,
  onSubmit,
}: DepositProofFormFieldsProps) {
  const errorId = useId();

  return (
    <form
      id={formId}
      noValidate
      onSubmit={onSubmit}
      className="space-y-4"
    >
      <ul className="space-y-1.5 rounded-md bg-sand/45 p-3.5 text-xs font-normal leading-[1.45] text-taupe">
        {guidelines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>

      <TextField
        id={referenceFieldId}
        label="Payment reference number"
        maxLength={120}
        value={paymentReference}
        disabled={isSubmitting}
        onChange={(event) => onChangeReference(event.target.value)}
        placeholder="GCash or bank transaction number"
        aria-describedby={validationError ? errorId : undefined}
        required
      />

      <PortalFilePicker
        inputRef={fileInputRef}
        accept="image/jpeg,image/png,image/webp,application/pdf"
        disabled={isSubmitting}
        onChange={onSelectFile}
        label={
          selectedFile
            ? selectedFile.name
            : 'Select receipt image or PDF (max 5 MB)'
        }
      />

      {validationError && (
        <p id={errorId} role="alert" className="text-xs font-medium text-rosewood">
          {validationError}
        </p>
      )}
    </form>
  );
}
