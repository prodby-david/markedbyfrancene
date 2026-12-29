import { ExternalLink, Receipt, Upload } from 'lucide-react';
import { getLatestDepositProof } from '../../../../shared/lib/booking';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import { useHoldCountdown } from '../../hooks/useHoldCountdown';
import type { DepositProofPanelProps } from '../../types/clientBookings.types';
import { DepositProofUploadModal } from './DepositProofUploadModal';

export function DepositProofPanel({
  booking,
  isMutating,
  isModalOpen,
  onOpenModal,
  onCloseModal,
  onUploadProof,
  onOpenReceipt,
}: DepositProofPanelProps) {
  const holdCountdown = useHoldCountdown(
    booking.status === 'pending_deposit' ? booking.hold_expires_at : null,
  );
  const isHoldExpired =
    booking.status === 'pending_deposit' && holdCountdown.isExpired;
  const canUpload = booking.status === 'pending_deposit' && !isHoldExpired;
  const latestProof = getLatestDepositProof(booking.deposit_proofs);

  return (
    <div className="space-y-3 py-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-sans text-sm font-semibold text-espresso">
          Deposit verification
        </h3>
        <div className="flex flex-wrap items-center gap-2">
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
          {booking.status === 'pending_deposit' && (
            <PortalButton
              variant="accent"
              size="sm"
              disabled={isMutating || isHoldExpired}
              onClick={onOpenModal}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isHoldExpired
                  ? 'Hold expired'
                  : latestProof
                    ? 'Resubmit receipt'
                    : 'Upload deposit receipt'}
              </span>
            </PortalButton>
          )}
        </div>
      </div>

      {latestProof ? (
        <>
          <div className="rounded-md bg-sand/50 p-3.5 text-xs">
            <p className="font-semibold text-espresso">
              Latest submission: {latestProof.status}
            </p>
            {latestProof.payment_reference && (
              <p className="mt-1 break-all text-taupe tabular-nums">
                Reference:{' '}
                <span className="font-mono font-medium text-espresso">
                  {latestProof.payment_reference}
                </span>
              </p>
            )}
            {latestProof.rejection_reason && (
              <p className="mt-1.5 break-words font-medium text-rosewood">
                Artist note: {latestProof.rejection_reason}
              </p>
            )}
          </div>

          <p className="text-xs leading-[1.45] text-taupe">
            {canUpload
              ? 'Upload an updated 50% downpayment screenshot or PDF with your payment reference number within the hold window.'
              : booking.status === 'pending_verification'
                ? "Receipt is awaiting Francene's review."
                : booking.status === 'confirmed' ||
                    booking.status === 'completed'
                  ? 'Downpayment verified.'
                  : 'Receipt uploads are closed for this reservation status.'}
          </p>
        </>
      ) : (
        <div className="rounded-md bg-sand/35">
          <PortalEmptyState
            compact
            framed={false}
            icon={<Receipt className="h-4 w-4" aria-hidden="true" />}
            title={
              canUpload
                ? 'No deposit receipt uploaded yet'
                : 'No deposit receipt on file'
            }
            description={
              canUpload
                ? 'Upload your 50% downpayment screenshot or PDF with your payment reference number within the hold window.'
                : booking.status === 'confirmed' ||
                    booking.status === 'completed'
                  ? 'Downpayment verified for this reservation.'
                  : 'Receipt uploads are closed for this reservation status.'
            }
          />
        </div>
      )}

      {canUpload && (
        <DepositProofUploadModal
          bookingId={booking.id}
          depositPayment={booking.deposit_payment}
          isOpen={isModalOpen}
          isMutating={isMutating}
          onClose={onCloseModal}
          onUploadProof={onUploadProof}
        />
      )}
    </div>
  );
}
