import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  AdminBooking,
  AdminBookingFilters,
  AdminBookingsPageResponse,
} from '../../../shared/types/admin.types';
import { AdminBookingsPage } from './AdminBookingsPage';

const fetchAdminBookingsMock = vi.fn<
  (filters?: AdminBookingFilters) => Promise<AdminBookingsPageResponse>
>();
const fetchAdminBookingMock = vi.fn<
  (bookingId: string) => Promise<AdminBooking>
>();
const requestBookingDepositReuploadMock = vi.fn<
  (bookingId: string, reason: string) => Promise<AdminBooking>
>();

vi.mock('../../../api/adminBookings.api', () => ({
  fetchAdminBookings: (filters?: AdminBookingFilters) =>
    fetchAdminBookingsMock(filters),
  fetchAdminBooking: (bookingId: string) => fetchAdminBookingMock(bookingId),
  approveBookingDeposit: vi.fn(),
  requestBookingDepositReupload: (bookingId: string, reason: string) =>
    requestBookingDepositReuploadMock(bookingId, reason),
  declineAdminBooking: vi.fn(),
  rescheduleAdminBooking: vi.fn(),
  completeAdminBooking: vi.fn(),
  markNoShowAdminBooking: vi.fn(),
  updateAdminBookingTravelFee: vi.fn(),
}));

vi.mock('../../../shared/hooks/useAuthUser', () => ({
  useAuthUser: () => ({
    data: {
      id: 'admin-1',
      name: 'Francene',
      email: 'francene@example.test',
      phone: '09171234567',
      role: 'admin',
      email_verified_at: '2026-12-01T00:00:00Z',
    },
    isPending: false,
    isError: false,
  }),
}));

function makeAdminBooking(overrides: Partial<AdminBooking> = {}): AdminBooking {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    reference_code: 'MBF-100001',
    service_id: 'svc-1',
    service_name_snapshot: 'Bridal Glam',
    service_address: 'Makati City',
    client_notes: null,
    start_at: '2026-12-20T01:00:00Z',
    end_at: '2026-12-20T03:00:00Z',
    occupied_start_at: '2026-12-20T01:00:00Z',
    occupied_end_at: '2026-12-20T04:00:00Z',
    total_duration_minutes: 120,
    base_price_centavos: 450000,
    addons_total_centavos: 0,
    estimated_one_way_fare_centavos: null,
    travel_fee_centavos: 0,
    travel_fee_confirmed_at: null,
    total_centavos: 450000,
    deposit_required_centavos: 225000,
    status: 'pending_verification',
    hold_expires_at: null,
    cancellation_reason: null,
    addons: [],
    deposit_proofs: [],
    inspo_media: [],
    created_at: '2026-12-10T01:00:00Z',
    client_name: 'Maria Clara',
    client_email: 'maria@example.test',
    client_phone: '09171234567',
    ...overrides,
  };
}

const sampleBooking = makeAdminBooking();
const secondBooking = makeAdminBooking({
  id: '22222222-2222-4222-8222-222222222222',
  reference_code: 'MBF-100002',
  client_name: 'Clara Reyes',
  status: 'confirmed',
});

const pageResponse: AdminBookingsPageResponse = {
  data: [sampleBooking, secondBooking],
  meta: {
    current_page: 1,
    last_page: 1,
    per_page: 25,
    total: 2,
    status_counts: {
      all: 12,
      pending_verification: 3,
      confirmed: 5,
      pending_deposit: 2,
      completed: 2,
    },
  },
};

function renderAdminBookingsPage(initialEntry = '/admin/bookings') {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AdminBookingsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('AdminBookingsPage', () => {
  beforeEach(() => {
    fetchAdminBookingsMock.mockReset();
    fetchAdminBookingMock.mockReset();
    requestBookingDepositReuploadMock.mockReset();
    Object.defineProperty(window, 'scrollTo', {
      writable: true,
      value: vi.fn(),
    });
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation(() => ({
        matches: false,
        media: '',
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });
    if (typeof globalThis.ResizeObserver === 'undefined') {
      globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
  });

  it('uses status_counts from a single query and preserves search focus while refetching', async () => {
    let resolveSearchRequest:
      | ((value: AdminBookingsPageResponse) => void)
      | undefined;
    const pendingSearch = new Promise<AdminBookingsPageResponse>((resolve) => {
      resolveSearchRequest = resolve;
    });

    fetchAdminBookingsMock.mockResolvedValueOnce(pageResponse);
    fetchAdminBookingsMock.mockReturnValueOnce(pendingSearch);

    renderAdminBookingsPage();

    const searchInput = await screen.findByPlaceholderText(
      'Search client name, booking code, or service',
    );

    expect(fetchAdminBookingsMock).toHaveBeenCalledTimes(1);
    expect(screen.getAllByText('Maria Clara').length).toBeGreaterThan(0);
    expect(
      screen.getByRole('button', { name: /All bookings/i }).textContent,
    ).toContain('12');
    expect(
      screen.getByRole('button', { name: /Verifying deposit/i }).textContent,
    ).toContain('3');
    expect(screen.getByText(/Showing 2 of 2 bookings/i)).toBeTruthy();

    const user = userEvent.setup();
    await user.click(searchInput);
    await user.type(searchInput, 'Maria');

    await waitFor(() => {
      expect(fetchAdminBookingsMock).toHaveBeenCalledTimes(2);
    });
    expect(fetchAdminBookingsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        status: 'all',
        search: 'Maria',
        page: 1,
      }),
    );
    expect(document.activeElement).toBe(searchInput);

    resolveSearchRequest?.(pageResponse);
    await pendingSearch;

    await waitFor(() => {
      expect(document.activeElement).toBe(searchInput);
    });
  });

  it('handles ?inspect= drawer loading, error retry, and switching bookings', async () => {
    const inspectId = '33333333-3333-4333-8333-333333333333';
    const remoteBooking = makeAdminBooking({
      id: inspectId,
      reference_code: 'MBF-300003',
      client_name: 'Elena Vargas',
    });

    fetchAdminBookingsMock.mockResolvedValue(pageResponse);
    fetchAdminBookingMock.mockRejectedValueOnce(new Error('Temporary outage'));
    fetchAdminBookingMock.mockResolvedValueOnce(remoteBooking);

    renderAdminBookingsPage(`/admin/bookings?inspect=${inspectId}`);

    expect(
      await screen.findByText('Could not load booking details'),
    ).toBeTruthy();

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Reload booking/i }));

    await waitFor(() => {
      expect(screen.getByText('Elena Vargas')).toBeTruthy();
    });

    await user.click(
      screen.getByRole('button', { name: /Close booking verification drawer/i }),
    );
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    fetchAdminBookingMock.mockResolvedValueOnce(secondBooking);
    const inspectButtons = screen.getAllByRole('button', {
      name: /Open booking for Clara Reyes/i,
    });
    await user.click(inspectButtons[0]);

    await waitFor(() => {
      expect(
        screen.getByRole('dialog', {
          name: /Booking details for MBF-100002/i,
        }),
      ).toBeTruthy();
    });
  });

  it('keeps DepositActionModal mounted during an in-flight re-upload mutation', async () => {
    let resolveMutation: ((value: AdminBooking) => void) | undefined;
    const pendingMutation = new Promise<AdminBooking>((resolve) => {
      resolveMutation = resolve;
    });

    fetchAdminBookingsMock.mockResolvedValue(pageResponse);
    fetchAdminBookingMock.mockResolvedValue(sampleBooking);
    requestBookingDepositReuploadMock.mockReturnValueOnce(pendingMutation);

    renderAdminBookingsPage(`/admin/bookings?inspect=${sampleBooking.id}`);

    const reuploadBtn = await screen.findByRole('button', {
      name: /Request re-upload/i,
    });
    const user = userEvent.setup();
    await user.click(reuploadBtn);

    const textarea = await screen.findByLabelText(/Re-upload rejection reason/i);
    await user.type(textarea, 'Reference number clipped out.');

    const submitBtn = screen.getByRole('button', {
      name: /Send re-upload request/i,
    });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(requestBookingDepositReuploadMock).toHaveBeenCalledWith(
        sampleBooking.id,
        'Reference number clipped out.',
      );
    });

    // Optimistic booking update sets status to pending_deposit, yet modal remains mounted until mutation finishes
    expect(screen.getByText('Request receipt re-upload')).toBeTruthy();
    expect(
      (
        screen.getByRole('button', {
          name: /Send re-upload request/i,
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);

    resolveMutation?.(
      makeAdminBooking({
        status: 'pending_deposit',
        hold_expires_at: '2026-12-18T00:00:00Z',
      }),
    );
    await pendingMutation;

    await waitFor(() => {
      expect(screen.queryByText('Request receipt re-upload')).toBeNull();
    });
  });
});
