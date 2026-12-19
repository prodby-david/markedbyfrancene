import type { QueryClient } from '@tanstack/react-query';
import { clientQueryKeys } from '../../../api/queryKeys';
import type { BookingStatus } from '../../../shared/types/booking.types';
import type {
  ClientBooking,
  ClientBookingStatusBucket,
} from '../../../shared/types/client.types';
import type { BookingDossierModalKey } from '../types/clientFeature.types';

const HOURS_48_MS = 48 * 60 * 60 * 1000;

export function isHoldExpired(
  holdExpiresAt: string | null,
  nowMs: number = Date.now(),
): boolean {
  if (!holdExpiresAt) {
    return false;
  }
  const expiresMs = new Date(holdExpiresAt).getTime();
  return !Number.isNaN(expiresMs) && nowMs >= expiresMs;
}

export function isExpiredPendingHold(
  booking: Pick<ClientBooking, 'status' | 'hold_expires_at'>,
  nowMs: number = Date.now(),
): boolean {
  return (
    booking.status === 'pending_deposit' &&
    isHoldExpired(booking.hold_expires_at, nowMs)
  );
}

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
  const totalSeconds = Math.ceil(remainingMs / 1000);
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
  reason: string | null;
} {
  if (isExpiredPendingHold(booking, nowMs)) {
    return {
      canCancel: false,
      reason: 'This booking hold window has expired.',
    };
  }

  const isActive =
    booking.status === 'pending_deposit' ||
    booking.status === 'pending_verification' ||
    booking.status === 'confirmed';

  if (!isActive) {
    return {
      canCancel: false,
      reason: 'Closed or completed reservations cannot be cancelled.',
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
      reason:
        'Cancellations close 48 hours before confirmed sessions. Message Francene directly for urgent updates.',
    };
  }

  return {
    canCancel: true,
    reason: null,
  };
}

export function canUploadInspo(
  booking: Pick<ClientBooking, 'status' | 'hold_expires_at'>,
  nowMs: number = Date.now(),
): boolean {
  if (isExpiredPendingHold(booking, nowMs)) {
    return false;
  }

  return (
    booking.status === 'pending_deposit' ||
    booking.status === 'pending_verification' ||
    booking.status === 'confirmed'
  );
}

export function isBookingDossierModalEligible(
  modal: BookingDossierModalKey,
  booking: ClientBooking,
  nowMs: number = Date.now(),
): boolean {
  switch (modal) {
    case 'deposit':
      return (
        booking.status === 'pending_deposit' &&
        !isHoldExpired(booking.hold_expires_at, nowMs)
      );
    case 'inspo':
      return canUploadInspo(booking, nowMs) && booking.inspo_media.length < 5;
    case 'cancel':
      return canClientModifyBooking(booking, nowMs).canCancel;
  }
}

export function parseTabParam(
  raw: string | null,
): ClientBookingStatusBucket | null {
  if (raw === 'action' || raw === 'upcoming' || raw === 'past') {
    return raw;
  }
  return null;
}

export async function invalidateClientBookingQueries(
  queryClient: QueryClient,
  bookingId?: string,
  extraKeys: ReadonlyArray<readonly unknown[]> = [],
): Promise<void> {
  const keys: Array<readonly unknown[]> = [
    clientQueryKeys.bookingsPrefix,
    ...extraKeys,
  ];
  if (bookingId) {
    keys.push(clientQueryKeys.bookingDetail(bookingId));
  }
  await Promise.all(
    keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  );
}

export function getClientFirstName(fullName?: string | null): string {
  if (!fullName) {
    return '';
  }
  const trimmed = fullName.trim();
  if (!trimmed) {
    return '';
  }
  return trimmed.split(/\s+/)[0] ?? '';
}
