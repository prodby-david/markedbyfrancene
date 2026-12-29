import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { adminQueryKeys, clientQueryKeys } from '../api/queryKeys';
import {
  consumePostAuthArrival,
  markPostAuthArrival,
  preparePostAuthNavigation,
  waitForPostAuthHandoff,
} from './postAuth';

vi.mock('../api/adminBookings.api', () => ({
  fetchAdminBookings: vi.fn().mockResolvedValue({ data: [], meta: {} }),
}));

vi.mock('../api/clientPortal.api', () => ({
  fetchClientBookings: vi.fn().mockResolvedValue({ data: [], meta: {} }),
}));

vi.mock('../features/admin/components/AdminLayout', () => ({
  AdminLayout: () => null,
}));

vi.mock('../features/admin/pages/AdminBookingsPage', () => ({
  AdminBookingsPage: () => null,
}));

vi.mock('../features/client/components/ClientLayout', () => ({
  ClientLayout: () => null,
}));

vi.mock('../features/client/pages/ClientBookingsPage', () => ({
  ClientBookingsPage: () => null,
}));

describe('postAuth handoff utilities', () => {
  beforeEach(() => {
    consumePostAuthArrival();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });
  });

  it('stores and consumes a single post-auth arrival marker', () => {
    markPostAuthArrival({
      kind: 'login',
      toastTitle: 'Welcome back',
      toastDescription: 'Signed in.',
    });
    expect(consumePostAuthArrival()).toEqual({
      kind: 'login',
      toastTitle: 'Welcome back',
      toastDescription: 'Signed in.',
    });
    expect(consumePostAuthArrival()).toBeNull();
  });

  it('skips handoff timeout immediately when reduced motion is preferred', async () => {
    await expect(waitForPostAuthHandoff(220)).resolves.toBeUndefined();
  });

  it('clears prior portal caches and warms admin bookings when navigating as admin', async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(
      clientQueryKeys.bookings({ status: 'action', page: 1, per_page: 50 }),
      {
        data: ['stale-client'],
      },
    );
    const spy = vi.spyOn(queryClient, 'prefetchQuery');

    await preparePostAuthNavigation(
      queryClient,
      {
        id: 'admin-1',
        name: 'Francene',
        email: 'francene@example.com',
        phone: '09171234567',
        role: 'admin',
        email_verified_at: '2026-12-01T00:00:00Z',
      },
      '/admin/bookings?inspect=123',
    );

    expect(
      queryClient.getQueryData(
        clientQueryKeys.bookings({ status: 'action', page: 1, per_page: 50 }),
      ),
    ).toBeUndefined();
    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: adminQueryKeys.bookings({
          status: 'all',
          page: 1,
          per_page: 25,
        }),
      }),
    );
  });

  it('warms active client bookings cache when navigating as client', async () => {
    const queryClient = new QueryClient();
    const spy = vi.spyOn(queryClient, 'prefetchQuery');

    await preparePostAuthNavigation(
      queryClient,
      {
        id: 'client-1',
        name: 'Maria',
        email: 'maria@example.com',
        phone: '09181234567',
        role: 'client',
        email_verified_at: '2026-12-01T00:00:00Z',
      },
      '/bookings',
    );

    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: clientQueryKeys.bookings({
          status: 'action',
          page: 1,
          per_page: 50,
        }),
      }),
    );
  });
});
