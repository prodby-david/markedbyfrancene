import { Globe, LogOut, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, NavLink } from 'react-router';
import { portalIconButtonClassName } from '../../../components/ui/portalControlStyles';
import { brandContact } from '../../../data/brand';
import { cn } from '../../../lib/cn';
import { backdropVariants } from '../../../lib/motion';
import { adminDrawerLeftVariants } from '../utils/adminMotion';
import {
  adminNavGroups,
  getAdminNavBadgeCount,
} from '../data/adminNavigation';
import type {
  AdminNavRailProps,
  NavGroupsListProps,
} from '../types/adminFeature.types';
import { AdminNavIcon } from './AdminNavIcon';

function NavGroupsList({
  pendingVerificationsCount,
  unclaimedRewardsCount,
  isCollapsed,
  variant,
  onItemClick,
}: NavGroupsListProps) {
  const counts = { pendingVerificationsCount, unclaimedRewardsCount };
  const isMobile = variant === 'mobile';

  return (
    <>
      {adminNavGroups.map((group, groupIndex) => (
        <div
          key={group.key}
          className={cn(
            !isMobile &&
              isCollapsed &&
              groupIndex > 0 &&
              'border-t border-border-warm pt-3',
          )}
        >
          {(isMobile || !isCollapsed) && (
            <p className="px-2.5 pb-1.5 text-xs font-medium text-taupe">
              {group.label}
            </p>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const badgeCount = getAdminNavBadgeCount(item.icon, counts);
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onItemClick}
                    title={!isMobile && isCollapsed ? item.label : undefined}
                    aria-label={
                      !isMobile && isCollapsed && badgeCount > 0
                        ? `${item.label} (${badgeCount} needing attention)`
                        : item.label
                    }
                    className={({ isActive }) =>
                      cn(
                        'group relative flex items-center rounded-md border text-sm font-medium transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood',
                        isMobile
                          ? 'min-h-11 justify-between gap-3 px-3 py-2'
                          : isCollapsed
                            ? 'min-h-9 justify-center px-2 py-1.5'
                            : 'min-h-9 justify-between gap-2.5 px-2.5 py-1.5',
                        isMobile
                          ? isActive
                            ? 'border-espresso bg-espresso tracking-[0.005em] text-cream'
                            : 'border-transparent text-espresso hover:bg-sand/45'
                          : isActive
                            ? 'border-espresso bg-espresso tracking-[0.005em] text-cream'
                            : 'border-transparent text-taupe hover:bg-cream/70 hover:text-espresso',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={cn(
                            'inline-flex min-w-0 items-center',
                            isMobile ? 'gap-3' : !isCollapsed && 'gap-2.5',
                          )}
                        >
                          <AdminNavIcon
                            icon={item.icon}
                            className={cn(
                              !isMobile && 'h-4 w-4',
                              isActive
                                ? 'text-blush-400'
                                : isMobile
                                  ? 'text-taupe'
                                  : 'text-taupe group-hover:text-espresso',
                            )}
                          />
                          {(isMobile || !isCollapsed) && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </span>

                        {badgeCount > 0 &&
                          (!isMobile && isCollapsed ? (
                            <span
                              aria-hidden="true"
                              className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rosewood px-1 text-[10px] font-medium leading-none text-cream tabular-nums"
                            >
                              {badgeCount}
                            </span>
                          ) : (
                            <span
                              aria-label={`${badgeCount} items needing attention`}
                              className={cn(
                                'inline-flex min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-medium tabular-nums',
                                isActive
                                  ? 'bg-rosewood text-cream'
                                  : 'bg-blush-100 text-rosewood',
                              )}
                            >
                              {badgeCount}
                            </span>
                          ))}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </>
  );
}

export function AdminNavRail({
  pendingVerificationsCount,
  unclaimedRewardsCount,
  isCollapsed,
  mobileOpen,
  isSigningOut,
  onCloseMobile,
  onSignOut,
}: AdminNavRailProps) {
  return (
    <>
      <aside
        aria-label="Artist desk navigation rail"
        className={cn(
          'hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col lg:border-r lg:border-border-warm/80 lg:bg-sand/50',
          isCollapsed ? 'lg:w-16' : 'lg:w-56',
        )}
      >
        <div
          className={cn(
            'flex h-14 shrink-0 items-center border-b border-border-warm/75',
            isCollapsed ? 'justify-center px-2' : 'px-3.5',
          )}
        >
          <Link
            to="/admin"
            aria-label="Marked by Francene artist desk home"
            title={brandContact.brandName}
            className="flex min-w-0 items-center gap-2.5 rounded-md py-1 transition-colors hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-espresso font-display text-base italic text-cream">
              MF
            </span>
            {!isCollapsed && (
              <span className="min-w-0">
                <span className="block truncate font-sans text-sm font-semibold leading-[1.25] tracking-[-0.01em] text-espresso">
                  {brandContact.brandName}
                </span>
                <span className="block truncate text-xs leading-[1.35] text-taupe">
                  Artist Desk
                </span>
              </span>
            )}
          </Link>
        </div>

        <nav
          aria-label="Artist admin sections"
          className="flex-1 space-y-4 overflow-y-auto px-2.5 py-4"
        >
          <NavGroupsList
            pendingVerificationsCount={pendingVerificationsCount}
            unclaimedRewardsCount={unclaimedRewardsCount}
            isCollapsed={isCollapsed}
            variant="desktop"
          />
        </nav>

        <div className="shrink-0 border-t border-border-warm/75 p-2.5">
          {!isCollapsed && (
            <div className="mb-2.5 px-2">
              <p className="truncate text-xs font-semibold leading-[1.35] text-espresso">
                {brandContact.artistName}
              </p>
              <p className="text-xs leading-[1.35] text-taupe">
                {brandContact.currencyAndTimezoneLabel}
              </p>
            </div>
          )}
          <div className="space-y-1.5">
            <Link
              to="/"
              title={isCollapsed ? 'Public site' : undefined}
              aria-label="Open public site"
              className={cn(
                'flex min-h-9 items-center rounded-md border border-border-warm/85 bg-cream text-xs font-medium text-espresso transition-colors hover:border-espresso/35 hover:bg-sand/55 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood',
                isCollapsed ? 'justify-center px-2' : 'justify-center gap-2 px-3',
              )}
            >
              <Globe
                className="h-3.5 w-3.5 shrink-0 text-taupe"
                aria-hidden="true"
              />
              {!isCollapsed && <span>Public site</span>}
            </Link>
            <button
              type="button"
              disabled={isSigningOut}
              onClick={onSignOut}
              title={isCollapsed ? 'Sign out' : undefined}
              aria-label="Sign out of artist desk"
              className={cn(
                'flex min-h-9 w-full items-center rounded-md border border-transparent text-xs font-medium text-taupe transition-colors hover:border-rosewood/40 hover:bg-blush-100/70 hover:text-rosewood active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer',
                isCollapsed ? 'justify-center px-2' : 'justify-center gap-2 px-3',
              )}
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {!isCollapsed && (
                <span>{isSigningOut ? 'Signing out…' : 'Sign out'}</span>
              )}
            </button>
          </div>
        </div>
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={backdropVariants}
              onClick={onCloseMobile}
              aria-hidden="true"
              className="fixed inset-0 bg-espresso/50"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Artist desk navigation menu"
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={adminDrawerLeftVariants}
              className="fixed inset-y-0 left-0 z-10 flex w-72 max-w-[85vw] flex-col border-r border-border-warm bg-cream text-espresso"
            >
              <div className="flex h-14 shrink-0 items-center justify-between border-b border-border-warm/75 bg-cream px-4">
                <Link
                  to="/admin"
                  onClick={onCloseMobile}
                  className="flex min-w-0 items-center gap-2.5"
                >
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-espresso font-display text-base italic text-cream">
                    MF
                  </span>
                  <span className="truncate font-sans text-sm font-semibold text-espresso">
                    {brandContact.brandName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close artist navigation"
                  className={portalIconButtonClassName}
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <nav
                aria-label="Mobile artist admin sections"
                className="flex-1 space-y-5 overflow-y-auto px-4 py-4"
              >
                <NavGroupsList
                  pendingVerificationsCount={pendingVerificationsCount}
                  unclaimedRewardsCount={unclaimedRewardsCount}
                  isCollapsed={false}
                  variant="mobile"
                  onItemClick={onCloseMobile}
                />
              </nav>

              <div className="shrink-0 border-t border-border-warm/75 bg-cream px-4 py-4">
                <p className="text-sm font-medium text-espresso">
                  {brandContact.artistName}
                </p>
                <p className="mt-0.5 text-xs text-taupe">
                  {brandContact.currencyAndTimezoneLabel}
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  <Link
                    to="/"
                    onClick={onCloseMobile}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md border border-border-warm/85 bg-cream px-4 py-2 text-sm font-medium text-espresso transition-colors hover:border-espresso/35 hover:bg-sand/55 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood"
                  >
                    <Globe
                      className="h-4 w-4 text-taupe"
                      aria-hidden="true"
                    />
                    <span>Open public site</span>
                  </Link>
                  <button
                    type="button"
                    disabled={isSigningOut}
                    onClick={() => {
                      onCloseMobile();
                      onSignOut();
                    }}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md border border-border-warm/85 bg-cream px-4 py-2 text-sm font-medium text-rosewood transition-colors hover:border-rosewood/60 hover:bg-blush-100/70 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>{isSigningOut ? 'Signing out…' : 'Sign out'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
