import { Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router';
import { useLogoutMutation } from '../../../hooks/useAuthUser';
import { cn } from '../../../lib/cn';
import { getAdminRouteMeta } from '../data/adminNavigation';
import { useAdminBookingsQuery } from '../hooks/useAdminBookings';
import { useAdminLoyaltyQuery } from '../hooks/useAdminLoyalty';
import { useAdminSidebar } from '../hooks/useAdminSidebar';
import { getUnclaimedRewardsCount } from '../utils/loyalty';
import { AdminMobileBottomNav } from './AdminMobileBottomNav';
import { AdminNavRail } from './AdminNavRail';
import { AdminQuickJumpModal } from './AdminQuickJumpModal';
import { AdminUtilityBar } from './AdminUtilityBar';

export function AdminLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const {
    isCollapsed,
    toggleCollapsed,
    isMobileOpen,
    openMobile,
    closeMobile,
    toggleMobile,
    isQuickJumpOpen,
    openQuickJump,
    closeQuickJump,
  } = useAdminSidebar();

  const { data: bookings = [] } = useAdminBookingsQuery();
  const { data: loyalty } = useAdminLoyaltyQuery();
  const logoutMutation = useLogoutMutation();

  const handleSignOut = async () => {
    try {
      await logoutMutation.mutateAsync();
      void navigate('/login', { replace: true });
    } catch {
      return;
    }
  };

  const pendingVerificationsCount = bookings.filter(
    (booking) => booking.status === 'pending_verification',
  ).length;

  const unclaimedRewardsCount = getUnclaimedRewardsCount(loyalty);

  const { groupLabel, pageTitle } = getAdminRouteMeta(pathname);

  return (
    <div className="min-h-screen bg-sand/25 text-espresso">
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-espresso focus:px-4 focus:py-2 focus:text-sm focus:text-cream"
      >
        Skip to artist desk
      </a>

      <AdminNavRail
        pendingVerificationsCount={pendingVerificationsCount}
        unclaimedRewardsCount={unclaimedRewardsCount}
        isCollapsed={isCollapsed}
        mobileOpen={isMobileOpen}
        isSigningOut={logoutMutation.isPending}
        onCloseMobile={closeMobile}
        onSignOut={() => {
          void handleSignOut();
        }}
      />

      <div
        className={cn(
          'flex min-h-screen flex-col',
          isCollapsed ? 'lg:pl-16' : 'lg:pl-56',
        )}
      >
        <AdminUtilityBar
          groupLabel={groupLabel}
          pageTitle={pageTitle}
          pendingVerificationsCount={pendingVerificationsCount}
          isCollapsed={isCollapsed}
          mobileOpen={isMobileOpen}
          onToggleCollapsed={toggleCollapsed}
          onToggleMobile={toggleMobile}
          onOpenQuickJump={openQuickJump}
        />

        <main
          id="admin-main-content"
          className="mx-auto w-full max-w-[82rem] flex-1 scroll-pt-16 px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-7"
        >
          <Outlet />
        </main>
      </div>

      <AdminMobileBottomNav
        pendingVerificationsCount={pendingVerificationsCount}
        unclaimedRewardsCount={unclaimedRewardsCount}
        mobileOpen={isMobileOpen}
        onOpenMore={openMobile}
      />

      <AdminQuickJumpModal
        isOpen={isQuickJumpOpen}
        bookings={bookings}
        pendingVerificationsCount={pendingVerificationsCount}
        unclaimedRewardsCount={unclaimedRewardsCount}
        onClose={closeQuickJump}
        onNavigateRoute={(to) => {
          closeQuickJump();
          void navigate(to);
        }}
        onInspectBooking={(bookingId) => {
          closeQuickJump();
          void navigate(`/admin/bookings?inspect=${bookingId}`);
        }}
      />

      <ScrollRestoration />
    </div>
  );
}
