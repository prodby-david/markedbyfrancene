import { Check, Copy } from 'lucide-react';
import { Badge } from '../../../../components/ui/Badge';
import { getLatestDepositProof } from '../../../../lib/booking';
import { formatPhpFromCentavos } from '../../../../lib/currency';
import { formatManilaDateTime } from '../../../../lib/datetime';
import type { BookingDrawerReceiptSectionProps } from '../../types/adminFeature.types';

export function BookingDrawerReceiptSection({
  booking,
  copiedKey,
  onCopy,
}: BookingDrawerReceiptSectionProps) {
  const latestProof = getLatestDepositProof(booking.deposit_proofs);

  return (
    <>
      <section className="py-5">
        <h3 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
          Pricing breakdown (PHP)
        </h3>
        <dl className="mt-3 space-y-2 text-sm tabular-nums">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-taupe">{booking.service_name_snapshot}</dt>
            <dd className="font-medium text-espresso">
              {formatPhpFromCentavos(booking.base_price_centavos)}
            </dd>
          </div>
          {booking.addons.map((addon) => (
            <div
              key={addon.id}
              className="flex items-center justify-between gap-2"
            >
              <dt className="text-taupe">
                {addon.name_snapshot} x {addon.quantity}
              </dt>
              <dd className="font-medium text-espresso">
                {formatPhpFromCentavos(addon.line_total_centavos)}
              </dd>
            </div>
          ))}
          {booking.travel_fee_centavos > 0 && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-taupe">Transportation fee</dt>
              <dd className="font-medium text-espresso">
                {formatPhpFromCentavos(booking.travel_fee_centavos)}
              </dd>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-border-warm pt-2.5 font-semibold text-espresso">
            <dt>Booking total</dt>
            <dd>{formatPhpFromCentavos(booking.total_centavos)}</dd>
          </div>
          <div className="flex items-center justify-between text-rosewood">
            <dt className="font-medium">Required downpayment</dt>
            <dd className="font-semibold">
              {formatPhpFromCentavos(booking.deposit_required_centavos)}
            </dd>
          </div>
          <div className="flex items-center justify-between text-xs text-taupe">
            <dt>Balance on session day</dt>
            <dd>
              {formatPhpFromCentavos(
                Math.max(
                  0,
                  booking.total_centavos - booking.deposit_required_centavos,
                ),
              )}
            </dd>
          </div>
        </dl>
      </section>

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
          <p className="mt-2.5 text-sm text-taupe">
            No deposit receipt uploaded by the client yet.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {latestProof.preview_url && (
              <div className="overflow-hidden rounded-md bg-sand/50">
                <img
                  src={latestProof.preview_url}
                  alt={`Deposit receipt for ${booking.reference_code}`}
                  width={800}
                  height={600}
                  className="max-h-60 w-full object-cover object-top"
                />
              </div>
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
                      {copiedKey === 'payment' ? (
                        <span className="inline-flex items-center gap-0.5 text-rosewood">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Copied
                        </span>
                      ) : (
                        <Copy
                          className="h-3 w-3 text-taupe"
                          aria-hidden="true"
                        />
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
              {latestProof.preview_url && (
                <div className="flex items-end">
                  <a
                    href={latestProof.preview_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-rosewood underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood"
                  >
                    Open full receipt image
                  </a>
                </div>
              )}
            </dl>
            {latestProof.rejection_reason && (
              <p className="rounded-md bg-blush-100/75 px-3 py-2 text-xs text-rosewood">
                Last rejection note: {latestProof.rejection_reason}
              </p>
            )}
          </div>
        )}
      </section>

      {booking.inspo_media.length > 0 && (
        <section className="py-5">
          <h3 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso tabular-nums">
            Client inspiration ({booking.inspo_media.length})
          </h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {booking.inspo_media.map((media) => (
              <figure
                key={media.id}
                className="min-w-0 overflow-hidden rounded-md bg-sand/45"
              >
                {media.preview_url && (
                  <img
                    src={media.preview_url}
                    alt={media.caption ?? 'Client makeup inspiration photo'}
                    width={600}
                    height={750}
                    className="aspect-[4/5] w-full object-cover object-top"
                  />
                )}
                {media.caption && (
                  <figcaption className="px-2.5 py-2 text-xs text-taupe">
                    {media.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
