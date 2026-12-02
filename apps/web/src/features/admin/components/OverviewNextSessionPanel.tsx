import { Calendar, Check, Clock, Copy, MapPin } from 'lucide-react';
import { PortalButton } from '../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { useCopyToClipboard } from '../../../hooks/useCopyToClipboard';
import { formatPhpFromCentavos } from '../../../lib/currency';
import {
  formatManilaDate,
  formatManilaTimeRange,
} from '../../../lib/datetime';
import type { OverviewNextSessionPanelProps } from '../types/adminFeature.types';
import { BookingStatusBadge } from './BookingStatusBadge';
import { ClientMonogram } from './ClientMonogram';

export function OverviewNextSessionPanel({
  booking,
  onInspect,
}: OverviewNextSessionPanelProps) {
  const { copiedKey, copyValue } = useCopyToClipboard();

  return (
    <section
      aria-label="Next scheduled session"
      className="overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <div className="bg-espresso px-4 py-3.5 text-cream sm:px-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[0.005em] text-cream">
            Next session
          </h2>
          {booking && <BookingStatusBadge status={booking.status} />}
        </div>
        {booking && (
          <div className="mt-3 flex items-center gap-3">
            <ClientMonogram
              name={booking.client_name}
              size="md"
              className="border-cream/20 bg-cream/10 text-cream"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-[1.35] tracking-[0.005em] text-cream">
                {booking.client_name}
              </p>
              <p className="truncate text-xs leading-[1.45] tracking-[0.01em] text-cream/80">
                {booking.service_name_snapshot}
              </p>
            </div>
          </div>
        )}
      </div>

      {!booking ? (
        <PortalEmptyState
          compact
          framed={false}
          icon={<Calendar className="h-4 w-4" aria-hidden="true" />}
          title="No upcoming appointments"
          description="Your next client's name, time, and location will appear here once booked."
        />
      ) : (
        <div className="space-y-4 p-4 sm:p-5">
          <div className="space-y-2.5 text-xs">
            <p className="flex items-center gap-2 font-medium text-espresso tabular-nums">
              <Clock
                className="h-3.5 w-3.5 shrink-0 text-taupe"
                aria-hidden="true"
              />
              <span>
                {formatManilaDate(booking.start_at)},{' '}
                {formatManilaTimeRange(booking.start_at, booking.end_at)}
              </span>
            </p>
            <div className="flex items-start justify-between gap-2 text-taupe">
              <p className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-taupe"
                  aria-hidden="true"
                />
                <span>{booking.service_address}</span>
              </p>
              {booking.service_address && (
                <button
                  type="button"
                  onClick={() => {
                    void copyValue('address', booking.service_address);
                  }}
                  aria-label="Copy service address"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border-warm/85 bg-cream text-taupe transition-colors hover:border-espresso/35 hover:text-espresso active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood cursor-pointer"
                >
                  {copiedKey === 'address' ? (
                    <Check
                      className="h-3.5 w-3.5 text-rosewood"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-border-warm/75 pt-3 text-xs tabular-nums">
            <div>
              <span className="text-taupe">Total rate</span>
              <p className="font-semibold text-espresso">
                {formatPhpFromCentavos(booking.total_centavos)}
              </p>
            </div>
            <PortalButton
              variant="secondary"
              size="sm"
              onClick={() => onInspect(booking.id)}
            >
              Inspect booking
            </PortalButton>
          </div>
        </div>
      )}
    </section>
  );
}
