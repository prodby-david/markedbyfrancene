import { Navigate, Outlet, useLocation } from 'react-router';
import { Button } from '../components/ui/Button';
import { useAuthUser } from '../hooks/useAuthUser';
import type { RequireAuthProps } from './route.types';
import { resolvePostAuthRedirect } from './routeRedirect';

export function RequireAuth({ allowedRoles }: RequireAuthProps) {
  const location = useLocation();
  const { data: user, isPending, isError, refetch } = useAuthUser();

  if (isPending) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-screen items-center justify-center bg-cream px-4 text-sm text-taupe"
      >
        Checking your session…
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="flex min-h-screen items-center justify-center bg-cream px-4"
      >
        <div className="w-full max-w-sm rounded-lg border border-border-warm bg-sand/35 p-6 text-center">
          <h1 className="font-sans text-base font-semibold text-espresso">
            Unable to verify your session
          </h1>
          <p className="mt-1.5 text-sm text-taupe">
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
              Retry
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
  const { data: user } = useAuthUser();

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
