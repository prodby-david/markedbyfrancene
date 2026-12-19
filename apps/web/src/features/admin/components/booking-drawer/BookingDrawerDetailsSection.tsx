import { CalendarClock, Clock, FileText, Mail, MapPin, Phone } from 'lucide-react';
import { formatDurationMinutes } from '../../../../shared/lib/currency';
import {
  formatManilaDate,
  formatManilaDateTime,
  formatManilaTimeRange,
} from '../../../../shared/lib/datetime';
import { CopyIconSwap } from '../../../../shared/ui/CopyIconSwap';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import type { BookingDrawerDetailsSectionProps } from '../../types/adminBookings.types';

export function BookingDrawerDetailsSection({
  booking,
  copiedKey,
  onCopy,
}: BookingDrawerDetailsSectionProps) {
  return (
    <section className="space-y-3 py-5 first:pt-0 text-sm">
      <h3 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
        Client and session details
      </h3>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <p className="inline-flex min-w-0 items-center gap-2 text-espresso">
          <Mail className="h-4 w-4 shrink-0 text-taupe" aria-hidden="true" />
          <span className="truncate">{booking.client_email}</span>
        </p>
        <button
          type="button"
          onClick={() => {
            void onCopy('phone', booking.client_phone);
          }}
          aria-label={`Copy client phone ${booking.client_phone}`}
          className="inline-flex items-center gap-2 text-left text-espresso transition-colors hover:text-rosewood active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood tabular-nums cursor-pointer"
        >
          <Phone className="h-4 w-4 shrink-0 text-taupe" aria-hidden="true" />
          <span>{booking.client_phone}</span>
          <CopyIconSwap copied={copiedKey === 'phone'} />
          {copiedKey === 'phone' && (
            <span className="text-xs font-medium text-rosewood">Copied</span>
          )}
        </button>
      </div>

      <div className="space-y-1.5 pt-1">
        <p className="inline-flex items-start gap-2 font-medium text-espresso tabular-nums">
          <CalendarClock
            className="mt-0.5 h-4 w-4 shrink-0 text-taupe"
            aria-hidden="true"
          />
          <span>
            {formatManilaDate(booking.start_at)},{' '}
            {formatManilaTimeRange(booking.start_at, booking.end_at)}
          </span>
        </p>
        <p className="inline-flex items-start gap-2 text-xs text-taupe tabular-nums">
          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Buffer:{' '}
            {formatManilaTimeRange(
              booking.occupied_start_at,
              booking.occupied_end_at,
            )}{' '}
            ({formatDurationMinutes(booking.total_duration_minutes)})
          </span>
        </p>
        <p className="inline-flex items-start gap-2 text-espresso">
          <MapPin
            className="mt-0.5 h-4 w-4 shrink-0 text-taupe"
            aria-hidden="true"
          />
          <span className="min-w-0 break-words">
            {booking.service_address}
          </span>
        </p>
        {booking.hold_expires_at && booking.status === 'pending_deposit' && (
          <p className="text-xs font-medium text-rosewood tabular-nums">
            Slot hold expires: {formatManilaDateTime(booking.hold_expires_at)}
          </p>
        )}
      </div>

      {booking.client_notes?.trim() ? (
        <div className="rounded-md bg-sand/50 p-3.5">
          <p className="text-xs font-medium text-taupe">Client notes</p>
          <p className="mt-1 max-w-[65ch] text-sm font-normal leading-[1.48] text-pretty text-espresso">
            {booking.client_notes}
          </p>
        </div>
      ) : (
        <div className="rounded-md border border-border-warm/60 bg-sand/25">
          <PortalEmptyState
            compact
            framed={false}
            icon={<FileText className="h-4 w-4" aria-hidden="true" />}
            title="No client notes"
            description="The client didn't leave special requests or skin notes for this session."
          />
        </div>
      )}

      {booking.cancellation_reason && (
        <div className="rounded-md bg-blush-100/70 p-3.5">
          <p className="text-xs font-medium text-rosewood">Reason</p>
          <p className="mt-1 max-w-[65ch] text-sm font-normal leading-[1.45] text-pretty text-espresso">
            {booking.cancellation_reason}
          </p>
        </div>
      )}
    </section>
  );
}
