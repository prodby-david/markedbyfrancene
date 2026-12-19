import type { RouteObject } from 'react-router';
import { LandingPage } from '../features/landing/pages/LandingPage';
import { SiteLayout } from '../shared/layout/SiteLayout';
import { PlaceholderPage } from '../shared/ui/PlaceholderPage';
import { createLazyPage } from './lazyRoute';
import { GuestOnly } from './RouteGuards';
import {
  PublicPageSkeleton,
  SignInPageSkeleton,
  SignUpPageSkeleton,
} from './RouteSkeletons';

export const publicRoutes: RouteObject[] = [
  {
    path: '/',
    element: <SiteLayout />,
    HydrateFallback: PublicPageSkeleton,
    children: [
      {
        index: true,
        HydrateFallback: PublicPageSkeleton,
        element: <LandingPage />,
      },
      {
        path: 'services',
        ...createLazyPage(
          () => import('../features/catalog/pages/ServicesPage'),
          (m) => m.ServicesPage,
          PublicPageSkeleton,
        ),
      },
      {
        path: 'terms',
        ...createLazyPage(
          () => import('../features/legal/pages/TermsPage'),
          (m) => m.TermsPage,
          PublicPageSkeleton,
        ),
      },
      {
        path: 'privacy',
        ...createLazyPage(
          () => import('../features/legal/pages/PrivacyPage'),
          (m) => m.PrivacyPage,
          PublicPageSkeleton,
        ),
      },
      {
        element: <GuestOnly />,
        HydrateFallback: SignInPageSkeleton,
        children: [
          {
            path: 'login',
            ...createLazyPage(
              () => import('../features/auth/pages/SignInPage'),
              (m) => m.SignInPage,
              SignInPageSkeleton,
            ),
          },
          {
            path: 'register',
            ...createLazyPage(
              () => import('../features/auth/pages/SignUpPage'),
              (m) => m.SignUpPage,
              SignUpPageSkeleton,
            ),
          },
          {
            path: 'forgot-password',
            ...createLazyPage(
              () => import('../features/auth/pages/ForgotPasswordPage'),
              (m) => m.ForgotPasswordPage,
              SignInPageSkeleton,
            ),
          },
          {
            path: 'reset-password',
            ...createLazyPage(
              () => import('../features/auth/pages/ResetPasswordPage'),
              (m) => m.ResetPasswordPage,
              SignInPageSkeleton,
            ),
          },
        ],
      },
      {
        path: 'verify-email',
        ...createLazyPage(
          () => import('../features/auth/pages/VerifyEmailPage'),
          (m) => m.VerifyEmailPage,
          PublicPageSkeleton,
        ),
      },
      {
        path: '*',
        HydrateFallback: PublicPageSkeleton,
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
];
