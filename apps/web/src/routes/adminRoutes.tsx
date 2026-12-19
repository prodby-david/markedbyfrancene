import { Navigate, type RouteObject } from 'react-router';
import { AdminShellSkeleton } from '../shared/portal/PortalShellSkeleton';
import { createLazyPage } from './lazyRoute';
import { RequireAuth } from './RouteGuards';
import { AdminPageSkeleton } from './RouteSkeletons';

export const adminRoutes: RouteObject[] = [
  {
    element: <RequireAuth allowedRoles={['admin']} />,
    HydrateFallback: AdminShellSkeleton,
    children: [
      {
        path: '/admin',
        ...createLazyPage(
          () => import('../features/admin/components/AdminLayout'),
          (m) => m.AdminLayout,
          AdminShellSkeleton,
        ),
        children: [
          {
            index: true,
            element: <Navigate to="/admin/bookings" replace />,
          },
          {
            path: 'bookings',
            ...createLazyPage(
              () => import('../features/admin/pages/AdminBookingsPage'),
              (m) => m.AdminBookingsPage,
              AdminPageSkeleton,
            ),
          },
          {
            path: 'services',
            ...createLazyPage(
              () => import('../features/admin/pages/AdminServicesPage'),
              (m) => m.AdminServicesPage,
              AdminPageSkeleton,
            ),
          },
          {
            path: 'schedule',
            ...createLazyPage(
              () => import('../features/admin/pages/AdminSchedulePage'),
              (m) => m.AdminSchedulePage,
              AdminPageSkeleton,
            ),
          },
        ],
      },
    ],
  },
];
