import { Navigate, Outlet, useLocation } from 'react-router';
import { Button } from '../shared/ui/Button';
import {
  AdminShellSkeleton,
  ClientShellSkeleton,
} from '../shared/portal/PortalShellSkeleton';
import { useAuthUser } from '../shared/hooks/useAuthUser';
import { SignInPageSkeleton, SignUpPageSkeleton } from './RouteSkeletons';
import type { RequireAuthProps } from './route.types';
import { resolvePostAuthRedirect } from './routeRedirect';

export function RequireAuth({ allowedRoles }: RequireAuthProps) {
  const location = useLocation();
  const { data: user, isPending, isError, refetch } = useAuthUser();

  if (isPending) {
    const isAdminRoute =
      allowedRoles?.includes('admin') ||
      location.pathname.startsWith('/admin');
    return isAdminRoute ? <AdminShellSkeleton /> : <ClientShellSkeleton />;
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="flex min-h-screen items-center justify-center bg-sand/35 px-4"
      >
        <div className="w-full max-w-sm rounded-lg border border-border-warm bg-cream p-6 text-center">
          <h1 className="font-sans text-base font-semibold leading-[1.3] text-espresso">
            Unable to verify your session
          </h1>
          <p className="mt-1.5 text-sm leading-[1.45] text-taupe">
            Check your connection and retry to continue.
          </p>
          <div className="mt-4">
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                void refetch();
              }}
            >
              Retry session check
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    const from = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <Navigate to={user.role === 'admin' ? '/admin' : '/bookings'} replace />
    );
  }

  return <Outlet />;
}

export function GuestOnly() {
  const location = useLocation();
  const { data: user, isPending } = useAuthUser();

  if (isPending) {
    return location.pathname.startsWith('/register') ? (
      <SignUpPageSkeleton />
    ) : (
      <SignInPageSkeleton />
    );
  }

  if (user) {
    return (
      <Navigate
        to={resolvePostAuthRedirect(location.state, user.role, '/bookings')}
        replace
      />
    );
  }

  return <Outlet />;
}
