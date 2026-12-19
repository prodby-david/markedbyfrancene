import { Search } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useSignOut } from '../../../shared/hooks/useAuthUser';
import { PortalLayout } from '../../../shared/portal/PortalLayout';
import { PortalNavRail } from '../../../shared/portal/PortalNavRail';
import { PortalUtilityBar } from '../../../shared/portal/PortalUtilityBar';
import { adminNavGroups } from '../constants/adminNavigation';
import { useAdminBookingsQuery } from '../hooks/useAdminBookings';
import { useAdminSidebar } from '../hooks/useAdminSidebar';
import { AdminNavIcon } from '../ui/AdminNavIcon';
import { getQuickJumpShortcutLabel } from '../utils/adminDeskHelpers';
import {
  getAdminNavBadgeCount,
  getAdminRouteMeta,
} from '../utils/adminNavigation';
import { AdminMobileBottomNav } from './AdminMobileBottomNav';
import { AdminQuickJumpModal } from './AdminQuickJumpModal';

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

  const { data: bookingsPage } = useAdminBookingsQuery({
    status: 'all',
    page: 1,
    per_page: 25,
  });
  const { signOut, isSigningOut } = useSignOut();

  const pendingVerificationsCount =
    bookingsPage?.meta.status_counts.pending_verification ?? 0;
  const { groupLabel, pageTitle } = getAdminRouteMeta(pathname);

  return (
    <PortalLayout
      rootClassName="min-h-screen overflow-x-clip bg-sand/25 text-espresso"
      skipHref="#admin-main-content"
      skipLabel="Skip to dashboard"
      mainId="admin-main-content"
      mainMaxWidthClassName="max-w-[82rem]"
      mainPaddingClassName="px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-7"
      isCollapsed={isCollapsed}
      navRail={
        <PortalNavRail
          groups={adminNavGroups}
          renderIcon={(icon, className) => (
            <AdminNavIcon icon={icon} className={className} />
          )}
          getBadgeCount={(icon) =>
            getAdminNavBadgeCount(icon, pendingVerificationsCount)
          }
          brandTo="/admin/bookings"
          brandAriaLabel="Marked by Francene admin home"
          brandSubtitle="Admin desk"
          railAriaLabel="Admin navigation"
          sectionsAriaLabel="Admin navigation sections"
          mobileDialogAriaLabel="Admin navigation"
          mobileCloseAriaLabel="Close admin navigation"
          isCollapsed={isCollapsed}
          mobileOpen={isMobileOpen}
          isSigningOut={isSigningOut}
          onCloseMobile={closeMobile}
          onSignOut={() => {
            void signOut();
          }}
        />
      }
      utilityBar={
        <PortalUtilityBar
          brandTo="/admin/bookings"
          brandAriaLabel="Marked by Francene admin home"
          maxWidthClassName="max-w-[82rem]"
          collapseExpandLabel="Expand admin navigation"
          collapseCollapseLabel="Collapse admin navigation"
          openMenuAriaLabel="Open admin navigation"
          isCollapsed={isCollapsed}
          mobileOpen={isMobileOpen}
          onToggleCollapsed={toggleCollapsed}
          onToggleMobile={toggleMobile}
          desktopHeading={
            <nav
              aria-label="Breadcrumb"
              className="hidden min-w-0 items-center gap-2 text-xs sm:text-sm lg:flex"
            >
              <Link
                to="/admin/bookings"
                className="whitespace-nowrap rounded-sm text-taupe transition-colors hover:text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood"
              >
                {groupLabel}
              </Link>
              <span aria-hidden="true" className="text-border-warm">
                /
              </span>
              <span
                aria-current="page"
                className="truncate font-semibold text-espresso"
              >
                {pageTitle}
              </span>
            </nav>
          }
          rightActions={
            <>
              {pendingVerificationsCount > 0 && (
                <Link
                  to="/admin/bookings"
                  className="inline-flex min-h-8 items-center gap-1.5 whitespace-nowrap rounded-full border border-border-warm/80 bg-cream px-3 py-1 text-xs font-medium text-espresso tabular-nums transition-colors hover:border-rosewood/45 hover:bg-blush-100/40 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-rosewood"
                  />
                  <span className="sm:hidden">
                    {pendingVerificationsCount} pending
                  </span>
                  <span className="hidden sm:inline">
                    {pendingVerificationsCount}{' '}
                    {pendingVerificationsCount === 1
                      ? 'receipt pending'
                      : 'receipts pending'}
                  </span>
                </Link>
              )}

              <button
                type="button"
                onClick={openQuickJump}
                aria-label="Open quick jump search"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md border border-border-warm/65 bg-sand/25 text-xs font-medium text-espresso transition-colors hover:border-espresso/30 hover:bg-sand/50 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood sm:h-8 sm:w-auto sm:px-2.5"
              >
                <Search className="h-3.5 w-3.5 text-taupe" aria-hidden="true" />
                <span className="hidden text-taupe sm:inline">Quick jump</span>
                <kbd className="hidden rounded border border-border-warm/85 bg-cream px-1.5 py-0.5 font-sans text-xs leading-none text-taupe md:inline">
                  {getQuickJumpShortcutLabel()}
                </kbd>
              </button>
            </>
          }
        />
      }
      footerNav={
        <AdminMobileBottomNav
          pendingVerificationsCount={pendingVerificationsCount}
          mobileOpen={isMobileOpen}
          onOpenMore={openMobile}
        />
      }
      overlays={
        <AdminQuickJumpModal
          isOpen={isQuickJumpOpen}
          pendingVerificationsCount={pendingVerificationsCount}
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
      }
    />
  );
}
