import type { QueryClient } from '@tanstack/react-query';
import { clearPortalCaches } from '../api/queryClient';
import { adminQueryKeys, clientQueryKeys } from '../api/queryKeys';
import type { AuthUser } from '../shared/types/api.types';
import type { PostAuthArrival } from './route.types';

const POST_AUTH_HANDOFF_MS = 220;
const DEFAULT_ADMIN_BOOKINGS_FILTERS = {
  status: 'all' as const,
  page: 1,
  per_page: 25,
};
const DEFAULT_CLIENT_BOOKINGS_FILTERS = {
  status: 'action' as const,
  page: 1,
  per_page: 50,
};

let pendingPostAuthArrival: PostAuthArrival | null = null;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function waitForPostAuthHandoff(
  ms: number = POST_AUTH_HANDOFF_MS,
): Promise<void> {
  if (ms <= 0 || prefersReducedMotion()) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function markPostAuthArrival(arrival: PostAuthArrival): void {
  pendingPostAuthArrival = arrival;
}

export function consumePostAuthArrival(): PostAuthArrival | null {
  const current = pendingPostAuthArrival;
  pendingPostAuthArrival = null;
  return current;
}

function preloadAdminChunks(pathname: string): Promise<unknown> {
  const loaders: Array<Promise<unknown>> = [
    import('../features/admin/components/AdminLayout'),
  ];

  if (pathname.startsWith('/admin/services')) {
    loaders.push(import('../features/admin/pages/AdminServicesPage'));
  } else if (pathname.startsWith('/admin/schedule')) {
    loaders.push(import('../features/admin/pages/AdminSchedulePage'));
  } else {
    loaders.push(import('../features/admin/pages/AdminBookingsPage'));
  }

  return Promise.allSettled(loaders);
}

function preloadClientChunks(pathname: string): Promise<unknown> {
  const loaders: Array<Promise<unknown>> = [
    import('../features/client/components/ClientLayout'),
  ];

  if (pathname === '/book' || pathname.startsWith('/book/')) {
    loaders.push(import('../features/client/pages/ClientBookPage'));
  } else if (pathname.startsWith('/profile')) {
    loaders.push(import('../features/client/pages/ClientProfilePage'));
  } else if (pathname.startsWith('/bookings/')) {
    loaders.push(import('../features/client/pages/ClientBookingDetailPage'));
  } else {
    loaders.push(import('../features/client/pages/ClientBookingsPage'));
  }

  return Promise.allSettled(loaders);
}

export function preloadClientEntryChunks(): void {
  void preloadClientChunks('/bookings');
}

function warmPrimaryPortalQuery(
  queryClient: QueryClient,
  role: AuthUser['role'],
): void {
  if (role === 'admin') {
    void import('../api/adminBookings.api').then((api) =>
      queryClient.prefetchQuery({
        queryKey: adminQueryKeys.bookings(DEFAULT_ADMIN_BOOKINGS_FILTERS),
        queryFn: ({ signal }) =>
          api.fetchAdminBookings(DEFAULT_ADMIN_BOOKINGS_FILTERS, signal),
        staleTime: 15_000,
      }),
    );
    return;
  }

  void import('../api/clientPortal.api').then((api) =>
    queryClient.prefetchQuery({
      queryKey: clientQueryKeys.bookings(DEFAULT_CLIENT_BOOKINGS_FILTERS),
      queryFn: ({ signal }) =>
        api.fetchClientBookings(DEFAULT_CLIENT_BOOKINGS_FILTERS, signal),
      staleTime: 15_000,
    }),
  );
}

export async function preparePostAuthNavigation(
  queryClient: QueryClient,
  user: AuthUser,
  targetPath: string,
): Promise<void> {
  clearPortalCaches(queryClient);
  const pathname = targetPath.split(/[?#]/, 1)[0];
  warmPrimaryPortalQuery(queryClient, user.role);

  if (user.role === 'admin') {
    await preloadAdminChunks(pathname);
    return;
  }

  await preloadClientChunks(pathname);
}
