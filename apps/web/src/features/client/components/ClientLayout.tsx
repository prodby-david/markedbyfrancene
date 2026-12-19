import { useLocation } from 'react-router';
import { useSignOut } from '../../../shared/hooks/useAuthUser';
import { usePortalSidebar } from '../../../shared/hooks/usePortalSidebar';
import { PortalLayout } from '../../../shared/portal/PortalLayout';
import { PortalNavRail } from '../../../shared/portal/PortalNavRail';
import { PortalUtilityBar } from '../../../shared/portal/PortalUtilityBar';
import { clientNavGroups } from '../constants/clientNavigation';
import { useClientBookingsQuery } from '../hooks/useClientBookingsQuery';
import { ClientNavIcon } from '../ui/ClientNavIcon';
import { getBookingBucket } from '../utils/clientBookings';
import {
  getClientNavBadgeCount,
  getClientPageTitle,
} from '../utils/clientNavigation';
import { ClientMobileBottomNav } from './ClientMobileBottomNav';

const CLIENT_SIDEBAR_STORAGE_KEY = 'mbf-client-sidebar-collapsed';

export function ClientLayout() {
  const { pathname } = useLocation();
  const {
    isCollapsed,
    toggleCollapsed,
    isMobileOpen,
    closeMobile,
    toggleMobile,
  } = usePortalSidebar({
    storageKey: CLIENT_SIDEBAR_STORAGE_KEY,
    enableCollapseShortcut: true,
  });
  const { data: bookingsPage } = useClientBookingsQuery();
  const { signOut, isSigningOut } = useSignOut();

  const bookings = bookingsPage?.data ?? [];
  const actionNeededCount = bookings.filter(
    (booking) => getBookingBucket(booking.status) === 'action',
  ).length;

  const pageTitle = getClientPageTitle(pathname);

  return (
    <PortalLayout
      rootClassName="min-h-screen bg-sand/35 text-espresso"
      skipHref="#client-main-content"
      skipLabel="Skip to client portal"
      mainId="client-main-content"
      mainMaxWidthClassName="max-w-[78rem]"
      isCollapsed={isCollapsed}
      navRail={
        <PortalNavRail
          groups={clientNavGroups}
          renderIcon={(icon, className) => (
            <ClientNavIcon icon={icon} className={className} />
          )}
          getBadgeCount={(icon) =>
            getClientNavBadgeCount(icon, actionNeededCount)
          }
          brandTo="/bookings"
          brandAriaLabel="Marked by Francene client portal home"
          brandSubtitle="Client portal"
          railAriaLabel="Client navigation rail"
          sectionsAriaLabel="Client portal sections"
          mobileDialogAriaLabel="Client navigation menu"
          mobileCloseAriaLabel="Close client navigation"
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
          brandTo="/bookings"
          brandAriaLabel="Marked by Francene client portal home"
          brandSize="sm"
          maxWidthClassName="max-w-[78rem]"
          collapseExpandLabel="Expand navigation rail"
          collapseCollapseLabel="Collapse navigation rail"
          openMenuAriaLabel="Open navigation menu"
          isCollapsed={isCollapsed}
          mobileOpen={isMobileOpen}
          onToggleCollapsed={toggleCollapsed}
          onToggleMobile={toggleMobile}
          desktopHeading={
            <span
              aria-current="page"
              className="hidden min-w-0 truncate font-sans text-sm font-semibold text-espresso lg:block"
            >
              {pageTitle}
            </span>
          }
        />
      }
      footerNav={
        <ClientMobileBottomNav actionNeededCount={actionNeededCount} />
      }
    />
  );
}
