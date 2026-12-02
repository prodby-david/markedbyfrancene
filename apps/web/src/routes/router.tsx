import type { ComponentType } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { SiteLayout } from '../components/layout/SiteLayout';
import { PlaceholderPage } from '../components/ui/PlaceholderPage';
import { SignInPage } from '../features/auth/pages/SignInPage';
import { SignUpPage } from '../features/auth/pages/SignUpPage';
import { AvailabilityPage } from '../features/availability/pages/AvailabilityPage';
import { ServicesPage } from '../features/catalog/pages/ServicesPage';
import { LandingPage } from '../features/landing/pages/LandingPage';
import { PortfolioPage } from '../features/portfolio/pages/PortfolioPage';
import { ReviewsPage } from '../features/reviews/pages/ReviewsPage';
import { GuestOnly, RequireAuth } from './RouteGuards';

function lazyRoute<TModule>(
  load: () => Promise<TModule>,
  pick: (mod: TModule) => ComponentType,
) {
  return async () => ({ Component: pick(await load()) });
}

export const router = createBrowserRouter([
  {
    element: <RequireAuth allowedRoles={['client']} />,
    children: [
      {
        path: '/dashboard',
        element: <Navigate to="/bookings" replace />,
      },
      {
        lazy: lazyRoute(
          () => import('../features/client/components/ClientLayout'),
          (m) => m.ClientLayout,
        ),
        children: [
          {
            path: '/bookings',
            lazy: lazyRoute(
              () => import('../features/client/pages/ClientBookingsPage'),
              (m) => m.ClientBookingsPage,
            ),
          },
          {
            path: '/bookings/:id',
            lazy: lazyRoute(
              () => import('../features/client/pages/ClientBookingDetailPage'),
              (m) => m.ClientBookingDetailPage,
            ),
          },
          {
            path: '/book',
            lazy: lazyRoute(
              () => import('../features/client/pages/ClientBookPage'),
              (m) => m.ClientBookPage,
            ),
          },
          {
            path: '/loyalty',
            lazy: lazyRoute(
              () => import('../features/client/pages/ClientLoyaltyPage'),
              (m) => m.ClientLoyaltyPage,
            ),
          },
          {
            path: '/profile',
            lazy: lazyRoute(
              () => import('../features/client/pages/ClientProfilePage'),
              (m) => m.ClientProfilePage,
            ),
          },
        ],
      },
    ],
  },
  {
    element: <RequireAuth allowedRoles={['admin']} />,
    children: [
      {
        path: '/admin',
        lazy: lazyRoute(
          () => import('../features/admin/components/AdminLayout'),
          (m) => m.AdminLayout,
        ),
        children: [
          {
            index: true,
            lazy: lazyRoute(
              () => import('../features/admin/pages/AdminOverviewPage'),
              (m) => m.AdminOverviewPage,
            ),
          },
          {
            path: 'bookings',
            lazy: lazyRoute(
              () => import('../features/admin/pages/AdminBookingsPage'),
              (m) => m.AdminBookingsPage,
            ),
          },
          {
            path: 'services',
            lazy: lazyRoute(
              () => import('../features/admin/pages/AdminServicesPage'),
              (m) => m.AdminServicesPage,
            ),
          },
          {
            path: 'schedule',
            lazy: lazyRoute(
              () => import('../features/admin/pages/AdminSchedulePage'),
              (m) => m.AdminSchedulePage,
            ),
          },
          {
            path: 'portfolio',
            lazy: lazyRoute(
              () => import('../features/admin/pages/AdminPortfolioPage'),
              (m) => m.AdminPortfolioPage,
            ),
          },
          {
            path: 'reviews',
            lazy: lazyRoute(
              () => import('../features/admin/pages/AdminReviewsPage'),
              (m) => m.AdminReviewsPage,
            ),
          },
          {
            path: 'loyalty',
            lazy: lazyRoute(
              () => import('../features/admin/pages/AdminLoyaltyPage'),
              (m) => m.AdminLoyaltyPage,
            ),
          },
        ],
      },
    ],
  },
  {
    path: '/',
    element: <SiteLayout />,
    children: [
      {
        index: true,
        element: <LandingPage />,
      },
      {
        path: 'services',
        element: <ServicesPage />,
      },
      {
        path: 'portfolio',
        element: <PortfolioPage />,
      },
      {
        path: 'reviews',
        element: <ReviewsPage />,
      },
      {
        path: 'availability',
        element: <AvailabilityPage />,
      },
      {
        element: <GuestOnly />,
        children: [
          {
            path: 'login',
            element: <SignInPage />,
          },
          {
            path: 'register',
            element: <SignUpPage />,
          },
          {
            path: 'forgot-password',
            element: (
              <PlaceholderPage
                badgeText="Account recovery"
                title="Password Reset Coming Next"
                description="Password reset email requests and token confirmation will be connected here once authentication endpoints are enabled."
                primaryActionLabel="Back to sign in"
                primaryActionTo="/login"
                secondaryActionLabel="Return home"
                secondaryActionTo="/"
              />
            ),
          },
        ],
      },
      {
        path: '*',
        element: (
          <PlaceholderPage
            badgeText="404"
            title="Page not found"
            description="The page you requested does not exist on Marked by Francene. Return to the home page or browse our service catalog."
            primaryActionLabel="Return home"
            primaryActionTo="/"
            secondaryActionLabel="View services"
            secondaryActionTo="/services"
          />
        ),
      },
    ],
  },
]);
