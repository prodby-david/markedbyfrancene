import { Clock, MapPin } from 'lucide-react';
import { useCopyToClipboard } from '../../../../shared/hooks/useCopyToClipboard';
import { formatDurationMinutes } from '../../../../shared/lib/currency';
import {
  formatManilaDate,
  formatManilaTimeRange,
} from '../../../../shared/lib/datetime';
import { CopyIconSwap } from '../../../../shared/ui/CopyIconSwap';
import { PortalButtonLink } from '../../../../shared/ui/PortalButton';
import type { BookingDossierHeaderProps } from '../../types/clientBookings.types';
import { BookingStatusBadge } from '../../../../shared/ui/BookingStatusBadge';
import { HoldCountdownBanner } from './HoldCountdownBanner';

export function BookingDossierHeader({
  booking,
  showDetailRouteLink = false,
}: BookingDossierHeaderProps) {
  const { copiedKey, copyValue } = useCopyToClipboard();

  return (
    <div className="space-y-3 pb-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="break-words font-sans text-lg font-semibold text-espresso">
            {booking.service_name_snapshot}
          </h2>
          <button
            type="button"
            onClick={() => {
              void copyValue('ref', booking.reference_code);
            }}
            aria-label={`Copy booking reference ${booking.reference_code}`}
            className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-sm font-sans text-xs font-semibold text-rosewood tabular-nums transition-colors hover:text-espresso active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55"
          >
            <span className="font-mono">{booking.reference_code}</span>
            <CopyIconSwap
              copied={copiedKey === 'ref'}
              idleClassName="text-rosewood"
            />
            {copiedKey === 'ref' && (
              <span className="text-xs font-medium text-rosewood">Copied</span>
            )}
          </button>
        </div>
        <BookingStatusBadge status={booking.status} variant="client" />
      </div>

      <div className="space-y-1.5 rounded-md bg-sand/50 p-3.5 text-xs">
        <p className="flex items-start gap-2 font-medium text-espresso tabular-nums">
          <Clock
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rosewood"
            aria-hidden="true"
          />
          <span className="min-w-0 break-words">
            {formatManilaDate(booking.start_at)},{' '}
            {formatManilaTimeRange(booking.start_at, booking.end_at)} (
            {formatDurationMinutes(booking.total_duration_minutes)})
          </span>
        </p>
        <p className="flex items-start gap-2 text-taupe">
          <MapPin
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rosewood"
            aria-hidden="true"
          />
          <span className="min-w-0 break-words">{booking.service_address}</span>
        </p>
      </div>

      {booking.status === 'pending_deposit' && (
        <HoldCountdownBanner
          holdExpiresAt={booking.hold_expires_at}
          variant="dossier"
        />
      )}

      {showDetailRouteLink && (
        <div>
          <PortalButtonLink
            to={`/bookings/${booking.id}`}
            variant="quiet"
            size="sm"
          >
            Open dedicated booking page
          </PortalButtonLink>
        </div>
      )}
    </div>
  );
}
