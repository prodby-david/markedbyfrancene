import { X } from 'lucide-react';
import { CopyIconSwap } from '../../../../shared/ui/CopyIconSwap';
import type { BookingDrawerHeaderProps } from '../../types/adminBookings.types';
import { BookingStatusBadge } from '../../../../shared/ui/BookingStatusBadge';
import { ClientMonogram } from '../../ui/ClientMonogram';

export function BookingDrawerHeader({
  booking,
  copiedKey,
  onCopy,
  onClose,
}: BookingDrawerHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b-2 border-b-champagne/75 bg-espresso px-5 py-4 text-cream sm:px-6">
      <div className="flex min-w-0 items-start gap-3">
        <ClientMonogram
          name={booking.client_name}
          size="md"
          className="mt-0.5 h-10 w-10 border-cream/20 bg-cream/10 text-sm text-cream"
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate font-sans text-base font-semibold leading-[1.3] tracking-[0.005em] text-cream sm:text-lg">
              {booking.client_name}
            </h2>
            <BookingStatusBadge status={booking.status} />
          </div>
          <p className="mt-0.5 text-sm leading-[1.45] tracking-[0.005em] text-cream/90">
            {booking.service_name_snapshot}
          </p>
          <button
            type="button"
            onClick={() => {
              void onCopy('ref', booking.reference_code);
            }}
            aria-label={`Copy reference code ${booking.reference_code}`}
            className="mt-1 inline-flex items-center gap-1.5 rounded-sm font-sans text-xs font-semibold tracking-[0.015em] text-blush-400 transition-colors hover:text-cream active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blush-400 tabular-nums cursor-pointer"
          >
            <span className="font-mono">{booking.reference_code}</span>
            <CopyIconSwap
              copied={copiedKey === 'ref'}
              sizeClassName="h-3.5 w-3.5"
              idleClassName="text-blush-400"
              copiedClassName="text-cream"
            />
            {copiedKey === 'ref' && (
              <span className="text-xs font-medium text-cream">Copied</span>
            )}
          </button>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close booking verification drawer"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-cream/20 bg-cream/10 text-cream transition-colors hover:border-blush-400 hover:bg-cream/20 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blush-400 cursor-pointer sm:h-9 sm:w-9"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
