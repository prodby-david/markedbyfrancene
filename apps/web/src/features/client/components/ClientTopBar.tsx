import { ExternalLink } from 'lucide-react';
import { Link, NavLink } from 'react-router';
import { brandContact } from '../../../data/brand';
import { cn } from '../../../lib/cn';
import { clientNavItems } from '../data/clientNavigation';
import type { ClientTopBarProps } from '../types/clientFeature.types';
import { ClientNavIcon } from './ClientNavIcon';

export function ClientTopBar({ actionNeededCount }: ClientTopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border-warm bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex h-15 w-full max-w-[78rem] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-6">
          <Link
            to="/bookings"
            className="inline-flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-espresso font-display text-sm font-semibold italic text-cream"
            >
              MF
            </span>
            <span className="truncate font-sans text-sm font-semibold text-espresso">
              {brandContact.brandName}
            </span>
          </Link>

          <nav
            aria-label="Client portal navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {clientNavItems.map((item) => {
              const badgeCount =
                item.icon === 'bookings' ? actionNeededCount : 0;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood',
                      isActive
                        ? 'bg-sand text-espresso'
                        : 'text-taupe hover:bg-sand/60 hover:text-espresso',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <ClientNavIcon
                        icon={item.icon}
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isActive ? 'text-rosewood' : 'text-taupe',
                        )}
                      />
                      <span>{item.label}</span>
                      {badgeCount > 0 && (
                        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-blush-100 px-1.5 py-0.5 text-[11px] font-semibold text-rosewood tabular-nums">
                          {badgeCount}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <Link
          to="/"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-border-warm bg-cream px-3 text-xs font-medium text-espresso transition-colors hover:border-rosewood hover:bg-sand/70 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood"
        >
          <span>Public site</span>
          <ExternalLink className="h-3.5 w-3.5 text-taupe" aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
