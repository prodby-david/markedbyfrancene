import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { clientQueryKeys } from '../../../api/queryKeys';
import type {
  ClientBooking,
  ClientBookingsPageResponse,
} from '../../../shared/types/client.types';
import {
  applyOptimisticBookingUpdate,
  rollbackOptimisticBookingUpdate,
} from './clientBookingCache';

function makeBooking(overrides: Partial<ClientBooking> = {}): ClientBooking {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    reference_code: 'MBF-100001',
    service_id: '22222222-2222-4222-8222-222222222222',
    service_name_snapshot: 'Soft Glam',
    service_address: 'BGC, Taguig City',
    client_notes: null,
    start_at: '2026-12-20T01:00:00Z',
    end_at: '2026-12-20T02:30:00Z',
    total_duration_minutes: 90,
    base_price_centavos: 180000,
    addons_total_centavos: 0,
    estimated_one_way_fare_centavos: null,
    travel_fee_centavos: 0,
    travel_fee_confirmed_at: null,
    total_centavos: 180000,
    deposit_required_centavos: 90000,
    status: 'pending_deposit',
    hold_expires_at: '2026-12-20T00:15:00Z',
    cancellation_reason: null,
    addons: [],
    deposit_proofs: [],
    inspo_media: [],
    created_at: '2026-12-10T01:00:00Z',
    ...overrides,
  };
}

describe('clientBookingCache', () => {
  it('optimistically updates ApiPaginatedResponse entries preserving meta and rolls back', async () => {
    const queryClient = new QueryClient();
    const booking = makeBooking();
    const otherBooking = makeBooking({
      id: '33333333-3333-4333-8333-333333333333',
      reference_code: 'MBF-100002',
    });

    const listKey = clientQueryKeys.bookings({
      status: 'action',
      page: 1,
      per_page: 50,
    });
    const detailKey = clientQueryKeys.bookingDetail(booking.id);

    const paginated: ClientBookingsPageResponse = {
      data: [booking, otherBooking],
      meta: {
        current_page: 1,
        last_page: 2,
        per_page: 50,
        total: 52,
        bucket_counts: { action: 2, upcoming: 10, past: 40 },
      },
      priority_booking: booking,
    };

    queryClient.setQueryData(listKey, paginated);
    queryClient.setQueryData(detailKey, booking);

    const snapshot = await applyOptimisticBookingUpdate(
      queryClient,
      booking.id,
      (entry) => ({
        ...entry,
        status: 'cancelled_by_client',
        hold_expires_at: null,
      }),
    );

    const updatedPage =
      queryClient.getQueryData<ClientBookingsPageResponse>(listKey);
    expect(updatedPage?.meta).toEqual({
      current_page: 1,
      last_page: 2,
      per_page: 50,
      total: 52,
      bucket_counts: { action: 2, upcoming: 10, past: 40 },
    });
    expect(updatedPage?.data[0].status).toBe('cancelled_by_client');
    expect(updatedPage?.data[0].hold_expires_at).toBeNull();
    expect(updatedPage?.data[1].status).toBe('pending_deposit');
    expect(updatedPage?.priority_booking?.status).toBe('cancelled_by_client');

    const updatedDetail = queryClient.getQueryData<ClientBooking>(detailKey);
    expect(updatedDetail?.status).toBe('cancelled_by_client');

    rollbackOptimisticBookingUpdate(queryClient, booking.id, snapshot);

    const rolledBackPage =
      queryClient.getQueryData<ClientBookingsPageResponse>(listKey);
    expect(rolledBackPage?.data[0].status).toBe('pending_deposit');
    expect(rolledBackPage?.priority_booking?.status).toBe('pending_deposit');
    expect(rolledBackPage?.meta.total).toBe(52);
    expect(queryClient.getQueryData<ClientBooking>(detailKey)?.status).toBe(
      'pending_deposit',
    );
  });
});
