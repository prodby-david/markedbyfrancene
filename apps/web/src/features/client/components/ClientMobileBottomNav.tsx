import { NavLink } from 'react-router';
import { cn } from '../../../shared/lib/cn';
import { clientBottomNavItems } from '../constants/clientNavigation';
import type { ClientMobileBottomNavProps } from '../types/clientFeature.types';
import { ClientNavIcon } from '../ui/ClientNavIcon';
import { getClientNavBadgeCount } from '../utils/clientNavigation';

export function ClientMobileBottomNav({
  actionNeededCount,
}: ClientMobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile client portal navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border-warm bg-cream/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm lg:hidden"
    >
      <ul
        className={cn(
          'mx-auto grid max-w-lg gap-1 py-1.5',
          clientBottomNavItems.length === 4 ? 'grid-cols-4' : 'grid-cols-3',
        )}
      >
        {clientBottomNavItems.map((item) => {
          const badgeCount = getClientNavBadgeCount(
            item.icon,
            actionNeededCount,
          );
          return (
            <li key={item.to} className="min-w-0">
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'relative flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-md px-1.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rosewood',
                    isActive ? 'bg-sand text-espresso' : 'text-taupe',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="relative inline-flex">
                      <ClientNavIcon
                        icon={item.icon}
                        className={cn(
                          'h-4 w-4',
                          isActive ? 'text-rosewood' : 'text-taupe',
                        )}
                      />
                      {badgeCount > 0 && (
                        <span className="absolute -right-2.5 -top-1.5 inline-flex min-w-4 items-center justify-center rounded-full bg-rosewood px-1 text-[10px] font-semibold leading-4 text-cream tabular-nums">
                          {badgeCount}
                        </span>
                      )}
                    </span>
                    <span className="max-w-full truncate">
                      {item.shortLabel}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
