import { Navigate } from 'react-router';
import type { RouteObject } from 'react-router';
import { ClientShellSkeleton } from '../shared/portal/PortalShellSkeleton';
import { createLazyPage } from './lazyRoute';
import { RequireAuth } from './RouteGuards';
import { ClientPageSkeleton } from './RouteSkeletons';

export const clientRoutes: RouteObject[] = [
  {
    element: <RequireAuth allowedRoles={['client']} />,
    HydrateFallback: ClientShellSkeleton,
    children: [
      {
        path: '/dashboard',
        HydrateFallback: ClientShellSkeleton,
        element: <Navigate to="/bookings" replace />,
      },
      {
        ...createLazyPage(
          () => import('../features/client/components/ClientLayout'),
          (m) => m.ClientLayout,
          ClientShellSkeleton,
        ),
        children: [
          {
            path: '/bookings',
            ...createLazyPage(
              () => import('../features/client/pages/ClientBookingsPage'),
              (m) => m.ClientBookingsPage,
              ClientPageSkeleton,
            ),
          },
          {
            path: '/bookings/:id',
            ...createLazyPage(
              () => import('../features/client/pages/ClientBookingDetailPage'),
              (m) => m.ClientBookingDetailPage,
              ClientPageSkeleton,
            ),
          },
          {
            path: '/book',
            ...createLazyPage(
              () => import('../features/client/pages/ClientBookPage'),
              (m) => m.ClientBookPage,
              ClientPageSkeleton,
            ),
          },
          {
            path: '/profile',
            ...createLazyPage(
              () => import('../features/client/pages/ClientProfilePage'),
              (m) => m.ClientProfilePage,
              ClientPageSkeleton,
            ),
          },
        ],
      },
    ],
  },
];
