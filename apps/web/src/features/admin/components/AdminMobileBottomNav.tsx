import { Ellipsis } from 'lucide-react';
import { NavLink, useLocation } from 'react-router';
import { cn } from '../../../lib/cn';
import {
  adminBottomNavItems,
  getAdminNavBadgeCount,
  isAdminMoreRoute,
} from '../data/adminNavigation';
import type { AdminMobileBottomNavProps } from '../types/adminFeature.types';
import { AdminNavIcon } from './AdminNavIcon';

export function AdminMobileBottomNav({
  pendingVerificationsCount,
  unclaimedRewardsCount,
  mobileOpen,
  onOpenMore,
}: AdminMobileBottomNavProps) {
  const { pathname } = useLocation();
  const isMoreActive = mobileOpen || isAdminMoreRoute(pathname);
  const badgeCounts = { pendingVerificationsCount, unclaimedRewardsCount };

  return (
    <nav
      aria-label="Quick artist navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border-warm/80 bg-cream pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {adminBottomNavItems.map((item) => {
          const badgeCount = getAdminNavBadgeCount(item.icon, badgeCounts);
          return (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'relative flex min-h-16 flex-col items-center justify-center gap-1 px-1 py-1.5 text-xs font-medium transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-rosewood',
                    isActive
                      ? 'text-rosewood'
                      : 'text-taupe hover:text-espresso',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'relative inline-flex h-7 w-12 items-center justify-center rounded-full transition-colors',
                        isActive ? 'bg-blush-100/80' : 'bg-transparent',
                      )}
                    >
                      <AdminNavIcon icon={item.icon} />
                      {badgeCount > 0 && (
                        <span
                          aria-label={`${badgeCount} items needing attention`}
                          className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rosewood px-1 text-[10px] font-medium leading-none text-cream tabular-nums"
                        >
                          {badgeCount}
                        </span>
                      )}
                    </span>
                    <span className="truncate">{item.shortLabel}</span>
                  </>
                )}
              </NavLink>
            </li>
          );
        })}

        <li>
          <button
            type="button"
            onClick={onOpenMore}
            aria-expanded={mobileOpen}
            aria-label="More artist sections"
            className={cn(
              'flex min-h-16 w-full flex-col items-center justify-center gap-1 px-1 py-1.5 text-xs font-medium transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-rosewood cursor-pointer',
              isMoreActive ? 'text-rosewood' : 'text-taupe hover:text-espresso',
            )}
          >
            <span
              className={cn(
                'inline-flex h-7 w-12 items-center justify-center rounded-full transition-colors',
                isMoreActive ? 'bg-blush-100/80' : 'bg-transparent',
              )}
            >
              <Ellipsis className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <span>More</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
