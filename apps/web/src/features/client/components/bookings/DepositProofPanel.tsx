import { ExternalLink, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { PortalButton } from '../../../../components/ui/PortalButton';
import { TextField } from '../../../../components/ui/TextField';
import { getLatestDepositProof } from '../../../../lib/booking';
import { depositTransferGuidelines } from '../../data/clientNavigation';
import type { DepositProofPanelProps } from '../../types/clientFeature.types';
import { validateDepositFile } from '../../utils/clientValidation';

export function DepositProofPanel({
  booking,
  isMutating,
  onUploadProof,
  onOpenReceipt,
}: DepositProofPanelProps) {
  const [paymentReference, setPaymentReference] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canUpload = booking.status === 'pending_deposit';
  const latestProof = getLatestDepositProof(booking.deposit_proofs);

  const resetFileInput = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    setValidationError(null);
    const file = event.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const error = validateDepositFile(file);
    if (error) {
      setValidationError(error);
      resetFileInput();
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);
    if (!paymentReference.trim()) {
      setValidationError('Enter your bank or e-wallet transfer reference number.');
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
    } catch {
      return;
    }
  };

  return (
    <div className="space-y-4 py-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-sans text-sm font-semibold text-espresso">
          Deposit verification
        </h3>
        {latestProof && (
          <PortalButton
            variant="secondary"
            size="sm"
            disabled={isMutating}
            onClick={() => {
              void onOpenReceipt().catch(() => undefined);
            }}
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View latest receipt</span>
          </PortalButton>
        )}
      </div>

      {latestProof && (
        <div className="rounded-md bg-sand/50 p-3.5 text-xs">
          <p className="font-semibold text-espresso">
            Latest submission: {latestProof.status}
          </p>
          {latestProof.payment_reference && (
            <p className="mt-1 text-taupe tabular-nums">
              Reference:{' '}
              <span className="font-mono font-medium text-espresso">
                {latestProof.payment_reference}
              </span>
            </p>
          )}
          {latestProof.rejection_reason && (
            <p className="mt-1.5 font-medium text-rosewood">
              Artist note: {latestProof.rejection_reason}
            </p>
          )}
        </div>
      )}

      {canUpload ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <ul className="space-y-1 text-xs leading-relaxed text-taupe">
            {depositTransferGuidelines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

          <TextField
            id={`deposit-ref-${booking.id}`}
            label="Payment reference number"
            value={paymentReference}
            disabled={isMutating}
            onChange={(event) => setPaymentReference(event.target.value)}
            placeholder="GCash or bank transaction number"
            required
          />

          <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border-warm bg-sand/45 px-4 py-2.5 text-xs font-medium text-espresso transition-colors hover:border-rosewood hover:bg-blush-100/50 active:translate-y-px focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-rosewood">
            <Upload className="h-4 w-4 text-rosewood" aria-hidden="true" />
            <span>
              {selectedFile
                ? selectedFile.name
                : 'Select receipt image or PDF (max 5 MB)'}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              disabled={isMutating}
              onChange={handleFileSelect}
              className="sr-only disabled:cursor-not-allowed disabled:opacity-55"
            />
          </label>

          {validationError && (
            <p role="alert" className="text-xs font-medium text-rosewood">
              {validationError}
            </p>
          )}

          <PortalButton
            type="submit"
            variant="accent"
            size="md"
            disabled={isMutating}
          >
            Submit deposit receipt
          </PortalButton>
        </form>
      ) : (
        <p className="text-xs text-taupe">
          {booking.status === 'pending_verification'
            ? "Receipt is awaiting Francene's review."
            : booking.status === 'confirmed' || booking.status === 'completed'
              ? 'Downpayment verified.'
              : 'Receipt uploads are closed for this reservation status.'}
        </p>
      )}
    </div>
  );
}
