import type { BookingStatus } from '../../../types/booking.types';
import type {
  ClientBooking,
  ClientBookingStatusBucket,
} from '../../../types/client.types';

const HOURS_48_MS = 48 * 60 * 60 * 1000;

export function getBookingBucket(
  status: BookingStatus,
): ClientBookingStatusBucket {
  if (status === 'pending_deposit' || status === 'pending_verification') {
    return 'action';
  }
  if (status === 'confirmed') {
    return 'upcoming';
  }
  return 'past';
}

export function getPriorityBooking(
  bookings: ClientBooking[],
): ClientBooking | null {
  const byEarliestStart = (a: ClientBooking, b: ClientBooking) =>
    new Date(a.start_at).getTime() - new Date(b.start_at).getTime();

  for (const targetStatus of [
    'pending_deposit',
    'pending_verification',
    'confirmed',
  ] as const) {
    const match = bookings
      .filter((booking) => booking.status === targetStatus)
      .sort(byEarliestStart)[0];
    if (match) {
      return match;
    }
  }

  return null;
}

export function getClientStatusMeta(status: BookingStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case 'pending_deposit':
      return {
        label: 'Deposit required',
        className: 'border-blush-400/60 bg-blush-100 text-rosewood',
      };
    case 'pending_verification':
      return {
        label: 'Verifying receipt',
        className: 'border-champagne bg-cream text-espresso',
      };
    case 'confirmed':
      return {
        label: 'Confirmed',
        className: 'border-espresso bg-espresso text-cream',
      };
    case 'completed':
      return {
        label: 'Completed',
        className: 'border-border-warm bg-sand text-espresso',
      };
    case 'cancelled_by_client':
      return {
        label: 'Cancelled',
        className: 'border-border-warm bg-sand/60 text-taupe',
      };
    case 'declined_by_admin':
      return {
        label: 'Declined',
        className: 'border-blush-400/50 bg-blush-100/70 text-rosewood',
      };
    case 'expired':
      return {
        label: 'Hold expired',
        className: 'border-border-warm bg-sand/60 text-taupe',
      };
    case 'no_show':
      return {
        label: 'No-show',
        className: 'border-border-warm bg-sand/60 text-taupe',
      };
  }
}

export function formatHoldRemaining(
  holdExpiresAt: string | null,
  nowMs: number,
): { label: string; isExpired: boolean } {
  if (!holdExpiresAt) {
    return { label: '', isExpired: false };
  }
  const expiresMs = new Date(holdExpiresAt).getTime();
  if (Number.isNaN(expiresMs)) {
    return { label: '', isExpired: false };
  }
  const remainingMs = expiresMs - nowMs;
  if (remainingMs <= 0) {
    return { label: 'Hold expired', isExpired: true };
  }
  const totalSeconds = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, '0');
  const timeText =
    hours > 0
      ? `${hours}h ${pad(minutes)}m ${pad(seconds)}s`
      : `${pad(minutes)}m ${pad(seconds)}s`;
  return { label: timeText, isExpired: false };
}

export function canClientModifyBooking(
  booking: ClientBooking,
  nowMs: number = Date.now(),
): {
  canCancel: boolean;
  canReschedule: boolean;
  reason: string | null;
} {
  const isActive =
    booking.status === 'pending_deposit' ||
    booking.status === 'pending_verification' ||
    booking.status === 'confirmed';

  if (!isActive) {
    return {
      canCancel: false,
      canReschedule: false,
      reason: 'Closed or completed reservations cannot be modified.',
    };
  }

  const startMs = new Date(booking.start_at).getTime();
  if (
    booking.status === 'confirmed' &&
    !Number.isNaN(startMs) &&
    startMs - nowMs < HOURS_48_MS
  ) {
    return {
      canCancel: false,
      canReschedule: false,
      reason:
        'Changes close 48 hours before confirmed sessions. Message Francene directly for urgent updates.',
    };
  }

  const maxReschedules = booking.max_reschedules ?? 2;
  if (booking.reschedule_count >= maxReschedules) {
    return {
      canCancel: true,
      canReschedule: false,
      reason: `Reschedule limit reached (${maxReschedules} used). You may still cancel within cancellation cutoff rules.`,
    };
  }

  return {
    canCancel: true,
    canReschedule: true,
    reason: null,
  };
}

export function canUploadInspo(status: BookingStatus): boolean {
  return (
    status === 'pending_deposit' ||
    status === 'pending_verification' ||
    status === 'confirmed'
  );
}
