import { describe, expect, it } from 'vitest';
import type { ClientBooking } from '../../../shared/types/client.types';
import {
  canClientModifyBooking,
  canUploadInspo,
  formatHoldRemaining,
  isBookingDossierModalEligible,
  isExpiredPendingHold,
} from './clientBookings';

function makeClientBooking(
  overrides: Partial<ClientBooking> = {},
): ClientBooking {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    reference_code: 'MBF-100001',
    service_id: '22222222-2222-4222-8222-222222222222',
    service_name_snapshot: 'Bridal Glam',
    service_address: 'Makati City',
    client_notes: null,
    start_at: '2026-12-25T01:00:00Z',
    end_at: '2026-12-25T03:00:00Z',
    total_duration_minutes: 120,
    base_price_centavos: 450000,
    addons_total_centavos: 0,
    estimated_one_way_fare_centavos: null,
    travel_fee_centavos: 0,
    travel_fee_confirmed_at: null,
    total_centavos: 450000,
    deposit_required_centavos: 225000,
    status: 'pending_deposit',
    hold_expires_at: '2026-12-20T00:15:00Z',
    cancellation_reason: null,
    addons: [],
    deposit_proofs: [],
    inspo_media: [],
    created_at: '2026-12-20T00:00:00Z',
    ...overrides,
  };
}

describe('clientBookings helpers', () => {
  it('uses Math.ceil for remaining hold seconds so fractional seconds never display early 00s', () => {
    const expiresAt = '2026-12-20T00:15:00.000Z';
    const expiresMs = Date.parse(expiresAt);

    expect(formatHoldRemaining(expiresAt, expiresMs - 1)).toEqual({
      label: '00m 01s',
      isExpired: false,
    });
    expect(formatHoldRemaining(expiresAt, expiresMs - 60_001)).toEqual({
      label: '01m 01s',
      isExpired: false,
    });
    expect(formatHoldRemaining(expiresAt, expiresMs)).toEqual({
      label: 'Hold expired',
      isExpired: true,
    });
  });

  it('enforces expired-hold guards on cancel, inspo, and deposit modal eligibility', () => {
    const expiresAt = '2026-12-20T00:15:00.000Z';
    const activeMs = Date.parse(expiresAt) - 60_000;
    const expiredMs = Date.parse(expiresAt) + 1;

    const pendingBooking = makeClientBooking({ hold_expires_at: expiresAt });

    expect(isExpiredPendingHold(pendingBooking, activeMs)).toBe(false);
    expect(canClientModifyBooking(pendingBooking, activeMs).canCancel).toBe(true);
    expect(canUploadInspo(pendingBooking, activeMs)).toBe(true);
    expect(
      isBookingDossierModalEligible('deposit', pendingBooking, activeMs),
    ).toBe(true);
    expect(
      isBookingDossierModalEligible('cancel', pendingBooking, activeMs),
    ).toBe(true);
    expect(
      isBookingDossierModalEligible('inspo', pendingBooking, activeMs),
    ).toBe(true);

    expect(isExpiredPendingHold(pendingBooking, expiredMs)).toBe(true);
    expect(canClientModifyBooking(pendingBooking, expiredMs).canCancel).toBe(
      false,
    );
    expect(canUploadInspo(pendingBooking, expiredMs)).toBe(false);
    expect(
      isBookingDossierModalEligible('deposit', pendingBooking, expiredMs),
    ).toBe(false);
    expect(
      isBookingDossierModalEligible('cancel', pendingBooking, expiredMs),
    ).toBe(false);
    expect(
      isBookingDossierModalEligible('inspo', pendingBooking, expiredMs),
    ).toBe(false);
  });

  it('enforces 48-hour client cancel cutoff on confirmed bookings', () => {
    const startAt = '2026-12-25T01:00:00.000Z';
    const startMs = Date.parse(startAt);
    const confirmed = makeClientBooking({
      status: 'confirmed',
      hold_expires_at: null,
      start_at: startAt,
    });

    expect(
      canClientModifyBooking(confirmed, startMs - 49 * 3600 * 1000).canCancel,
    ).toBe(true);
    expect(
      canClientModifyBooking(confirmed, startMs - 47 * 3600 * 1000).canCancel,
    ).toBe(false);
  });
});
