import { useQuery } from '@tanstack/react-query';
import { ExternalLink, FileText, Receipt } from 'lucide-react';
import { fetchDepositProofViewUrl } from '../../../../api/bookingMedia.api';
import { getLatestDepositProof } from '../../../../shared/lib/booking';
import { formatPhpFromCentavos } from '../../../../shared/lib/currency';
import { formatManilaDateTime } from '../../../../shared/lib/datetime';
import { openExternalUrlWithPreopen } from '../../../../shared/lib/media';
import { notifyApiError } from '../../../../shared/lib/toast';
import { Badge } from '../../../../shared/ui/Badge';
import { CopyIconSwap } from '../../../../shared/ui/CopyIconSwap';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import type { BookingDrawerDepositSectionProps } from '../../types/adminBookings.types';
import { ShimmedImage } from '../../ui/ShimmedImage';

export function BookingDrawerDepositSection({
  booking,
  copiedKey,
  onCopy,
}: BookingDrawerDepositSectionProps) {
  const latestProof = getLatestDepositProof(booking.deposit_proofs);
  const isPdf = latestProof?.mime_type === 'application/pdf';

  const signedUrlQuery = useQuery({
    queryKey: ['admin', 'deposit-proof-url', booking.id, latestProof?.id],
    queryFn: () => fetchDepositProofViewUrl(booking.id, latestProof?.id),
    enabled: Boolean(latestProof) && !isPdf && !latestProof?.preview_url,
    staleTime: 5 * 60_000,
    retry: false,
  });

  const resolvedPreviewUrl =
    latestProof?.preview_url ?? signedUrlQuery.data?.url ?? null;

  const handleOpenReceipt = async () => {
    if (!latestProof) {
      return;
    }
    try {
      await openExternalUrlWithPreopen(async () => {
        const { url } = await fetchDepositProofViewUrl(
          booking.id,
          latestProof.id,
        );
        return url;
      });
    } catch (error) {
      notifyApiError(
        'Unable to open receipt',
        error,
        'Could not retrieve the private receipt link.',
      );
    }
  };

  return (
    <section className="py-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
          Deposit receipt
        </h3>
        {latestProof && (
          <Badge
            variant={
              latestProof.status === 'approved'
                ? 'espresso'
                : latestProof.status === 'rejected'
                  ? 'blush'
                  : 'rosewood'
            }
          >
            {latestProof.status.charAt(0).toUpperCase() +
              latestProof.status.slice(1)}
          </Badge>
        )}
      </div>

      {!latestProof ? (
        <div className="mt-3 rounded-md border border-border-warm/60 bg-sand/25">
          <PortalEmptyState
            compact
            framed={false}
            icon={<Receipt className="h-4 w-4" aria-hidden="true" />}
            title="No deposit receipt uploaded"
            description="The client hasn't submitted a downpayment screenshot for this booking yet."
          />
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          {isPdf ? (
            <div className="flex items-center justify-between gap-3 rounded-md border border-border-warm/70 bg-sand/35 px-3.5 py-3 text-xs text-espresso">
              <div className="flex items-center gap-2">
                <FileText
                  className="h-4 w-4 shrink-0 text-rosewood"
                  aria-hidden="true"
                />
                <span>PDF deposit receipt uploaded</span>
              </div>
              <PortalButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  void handleOpenReceipt();
                }}
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open PDF</span>
              </PortalButton>
            </div>
          ) : signedUrlQuery.isLoading && !resolvedPreviewUrl ? (
            <div className="h-44 w-full animate-pulse rounded-md bg-sand/60" />
          ) : resolvedPreviewUrl ? (
            <ShimmedImage
              src={resolvedPreviewUrl}
              alt={`Deposit receipt for ${booking.reference_code}`}
              width={800}
              height={600}
              containerClassName="rounded-md bg-sand/50"
              className="max-h-60 w-full object-cover object-top"
            />
          ) : (
            <p className="rounded-md border border-border-warm/70 bg-sand/30 px-3.5 py-2.5 text-xs text-taupe">
              Receipt preview is unavailable. Use the link below to open the
              signed receipt directly.
            </p>
          )}

          <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 tabular-nums">
            <div>
              <dt className="text-taupe">Payment reference</dt>
              <dd className="mt-0.5">
                {latestProof.payment_reference ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (latestProof.payment_reference) {
                        void onCopy('payment', latestProof.payment_reference);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-espresso transition-colors hover:text-rosewood focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood tabular-nums cursor-pointer"
                  >
                    <span className="font-mono">
                      {latestProof.payment_reference}
                    </span>
                    <CopyIconSwap copied={copiedKey === 'payment'} />
                    {copiedKey === 'payment' && (
                      <span className="text-rosewood">Copied</span>
                    )}
                  </button>
                ) : (
                  <span className="font-medium text-espresso">
                    Not provided
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-taupe">Declared amount</dt>
              <dd className="mt-0.5 font-semibold text-espresso">
                {latestProof.amount_centavos !== null
                  ? formatPhpFromCentavos(latestProof.amount_centavos)
                  : 'Not specified'}
              </dd>
            </div>
            <div>
              <dt className="text-taupe">Uploaded</dt>
              <dd className="mt-0.5 text-espresso">
                {formatManilaDateTime(latestProof.created_at)}
              </dd>
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => {
                  void handleOpenReceipt();
                }}
                className="inline-flex items-center gap-1 font-medium text-rosewood underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood cursor-pointer"
              >
                <span>Open full receipt</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </dl>
          {latestProof.rejection_reason && (
            <p className="rounded-md bg-blush-100/75 px-3 py-2 text-xs text-rosewood">
              Last rejection note: {latestProof.rejection_reason}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
