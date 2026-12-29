import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ClientBooking } from '../../../shared/types/client.types';
import { useClientBookingsPage } from './useClientBookingsPage';

const useClientBookingsQueryMock = vi.fn();

vi.mock('../../../shared/hooks/useAuthUser', () => ({
  useAuthUser: () => ({
    data: {
      id: 'client-1',
      name: 'Maria Client',
      email: 'maria@example.test',
      phone: '09181234567',
      role: 'client',
      email_verified_at: '2026-12-01T00:00:00Z',
    },
  }),
}));

vi.mock('./useClientUser', () => ({
  useClientAccountMutations: () => ({
    resendVerificationMutation: { mutate: vi.fn(), isPending: false },
  }),
}));

vi.mock('./useClientBookingsQuery', () => ({
  useClientBookingsQuery: (...args: unknown[]) =>
    useClientBookingsQueryMock(...args),
  useClientBookingDetailQuery: () => ({
    data: undefined,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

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
    status: 'completed',
    hold_expires_at: null,
    cancellation_reason: null,
    addons: [],
    deposit_proofs: [],
    inspo_media: [],
    created_at: '2026-12-10T01:00:00Z',
    ...overrides,
  };
}

describe('useClientBookingsPage', () => {
  beforeEach(() => {
    useClientBookingsQueryMock.mockReset();
  });

  it('requests active tab server-side and preserves bucket_counts and priority_booking', () => {
    const pastBooking = makeBooking({ status: 'completed' });
    const priorityBooking = makeBooking({
      id: '33333333-3333-4333-8333-333333333333',
      status: 'pending_deposit',
    });

    useClientBookingsQueryMock.mockReturnValue({
      data: {
        data: [pastBooking],
        meta: {
          current_page: 1,
          last_page: 2,
          per_page: 50,
          total: 52,
          bucket_counts: { action: 1, upcoming: 3, past: 52 },
        },
        priority_booking: priorityBooking,
      },
      isLoading: false,
      isFetching: false,
      isError: false,
      refetch: vi.fn(),
    });

    const queryClient = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/bookings?tab=past']}>
          {children}
        </MemoryRouter>
      </QueryClientProvider>
    );

    const { result } = renderHook(() => useClientBookingsPage(), { wrapper });

    expect(useClientBookingsQueryMock).toHaveBeenCalledWith({
      status: 'past',
      page: 1,
      per_page: 50,
    });
    expect(result.current.counts).toEqual({ action: 1, upcoming: 3, past: 52 });
    expect(result.current.priorityBooking?.id).toBe(priorityBooking.id);
    expect(result.current.filteredBookings).toEqual([pastBooking]);
    expect(result.current.showOnboardingCard).toBe(false);
  });
});
