import { useCopyToClipboard } from '../../../../shared/hooks/useCopyToClipboard';
import { cn } from '../../../../shared/lib/cn';
import type { DepositPaymentInstructions } from '../../../../shared/types/booking.types';
import { CopyIconSwap } from '../../../../shared/ui/CopyIconSwap';

interface DepositPaymentDetailsCardProps {
  payment?: DepositPaymentInstructions | null;
  compact?: boolean;
}

export function DepositPaymentDetailsCard({
  payment,
  compact = false,
}: DepositPaymentDetailsCardProps) {
  const { copiedKey, copyValue } = useCopyToClipboard();

  const channels = payment?.channels ?? [];
  const qrImageUrl = payment?.qr_image_url ?? null;

  if (channels.length === 0 && !qrImageUrl) {
    return (
      <div className="rounded-md border border-border-warm bg-sand/45 p-3.5 text-xs leading-[1.45] text-taupe">
        Deposit transfer details are not listed yet. Please message Francene
        directly for GCash or bank account details before uploading your
        receipt.
      </div>
    );
  }

  return (
    <div
      className={cn(
        'space-y-3 rounded-md border border-border-warm bg-sand/45',
        compact ? 'p-3.5' : 'p-4',
      )}
    >
      <p className="text-xs font-semibold text-espresso">
        Where to send your 50% downpayment
      </p>

      {channels.length > 0 && (
        <ul className="space-y-2">
          {channels.map((channel, index) => {
            const copyKey = `channel-${index}`;
            const isCopied = copiedKey === copyKey;

            return (
              <li
                key={`${channel.label}-${channel.account_number}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border-warm/80 bg-cream px-3 py-2.5"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-xs font-semibold text-rosewood">
                    {channel.label}
                  </p>
                  {channel.account_name && (
                    <p className="break-words text-xs text-taupe">
                      {channel.account_name}
                    </p>
                  )}
                  <p className="break-all font-mono text-sm font-semibold text-espresso tabular-nums">
                    {channel.account_number}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void copyValue(copyKey, channel.account_number);
                  }}
                  aria-label={`Copy ${channel.label} account number`}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-border-warm bg-sand/40 px-2.5 py-1.5 text-xs font-medium text-espresso transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood"
                >
                  <CopyIconSwap copied={isCopied} idleClassName="text-taupe" />
                  <span>{isCopied ? 'Copied' : 'Copy'}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {qrImageUrl && (
        <div className="pt-1 text-center">
          <img
            src={qrImageUrl}
            alt="Deposit payment QR code"
            loading="lazy"
            className={cn(
              'mx-auto w-auto rounded-md border border-border-warm bg-white object-contain p-2',
              compact ? 'max-h-40' : 'max-h-52',
            )}
          />
        </div>
      )}
    </div>
  );
}
