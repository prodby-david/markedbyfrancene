import { CalendarCheck, Search } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '../../../../shared/lib/cn';
import { formatManilaDate } from '../../../../shared/lib/datetime';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import type { QuickJumpResultsListProps } from '../../types/adminBookings.types';
import { AdminNavIcon } from '../../ui/AdminNavIcon';
import { adminTabPillTransition } from '../../utils/adminMotion';
import { getAdminNavBadgeCount } from '../../utils/adminNavigation';

interface QuickJumpResultRowProps {
  isHighlighted: boolean;
  icon: ReactNode;
  title: string;
  subtitle: string;
  subtitleClassName?: string;
  trailing?: ReactNode;
  onMouseEnter: () => void;
  onClick: () => void;
}

function QuickJumpResultRow({
  isHighlighted,
  icon,
  title,
  subtitle,
  subtitleClassName,
  trailing,
  onMouseEnter,
  onClick,
}: QuickJumpResultRowProps) {
  return (
    <button
      type="button"
      onMouseEnter={onMouseEnter}
      onClick={onClick}
      className="relative flex w-full items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left text-espresso transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rosewood cursor-pointer"
    >
      {isHighlighted && (
        <motion.span
          layoutId="admin-quickjump-active"
          transition={adminTabPillTransition}
          aria-hidden="true"
          className="absolute inset-0 rounded-md bg-sand/75"
        />
      )}
      <span className="relative z-10 flex min-w-0 items-center gap-3">
        {icon}
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-espresso">
            {title}
          </span>
          <span
            className={cn(
              'block truncate text-xs text-taupe',
              subtitleClassName,
            )}
          >
            {subtitle}
          </span>
        </span>
      </span>
      <span className="relative z-10 flex shrink-0 items-center gap-2">
        {trailing}
        {isHighlighted && (
          <kbd
            aria-hidden="true"
            className="hidden rounded border border-border-warm/85 bg-cream px-1.5 py-0.5 font-sans text-[11px] leading-none text-taupe sm:inline"
          >
            ↵
          </kbd>
        )}
      </span>
    </button>
  );
}

export function QuickJumpResultsList({
  normalizedQuery,
  matchingRoutes,
  matchingBookings,
  totalResults,
  boundedIndex,
  pendingVerificationsCount,
  onHighlight,
  onNavigateRoute,
  onInspectBooking,
}: QuickJumpResultsListProps) {
  if (totalResults === 0) {
    return (
      <PortalEmptyState
        compact
        framed={false}
        icon={<Search className="h-4 w-4" aria-hidden="true" />}
        title="No matching pages or bookings"
        description="Try a section name like Schedule or Services, or search a client name or reference code."
      />
    );
  }

  return (
    <div className="space-y-4">
      {matchingRoutes.length > 0 && (
        <div>
          <p className="px-2.5 pb-1.5 text-[0.6875rem] font-semibold tracking-[0.02em] text-taupe/90">
            Admin sections
          </p>
          <ul className="space-y-0.5">
            {matchingRoutes.map((item, idx) => {
              const isHighlighted = boundedIndex === idx;
              const badgeCount = getAdminNavBadgeCount(
                item.icon,
                pendingVerificationsCount,
              );
              return (
                <li key={item.to}>
                  <QuickJumpResultRow
                    isHighlighted={isHighlighted}
                    icon={
                      <AdminNavIcon
                        icon={item.icon}
                        className={
                          isHighlighted ? 'text-rosewood' : 'text-taupe'
                        }
                      />
                    }
                    title={item.label}
                    subtitle={item.description}
                    trailing={
                      badgeCount > 0 ? (
                        <span className="inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-blush-100 px-1.5 py-0.5 text-xs font-medium text-rosewood tabular-nums">
                          {badgeCount}
                        </span>
                      ) : undefined
                    }
                    onMouseEnter={() => onHighlight(idx)}
                    onClick={() => onNavigateRoute(item.to)}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {matchingBookings.length > 0 ? (
        <div>
          <p className="px-2.5 pb-1.5 text-[0.6875rem] font-semibold tracking-[0.02em] text-taupe/90">
            {normalizedQuery ? 'Matching bookings' : 'Active bookings'}
          </p>
          <ul className="space-y-0.5">
            {matchingBookings.map((booking, bookingIdx) => {
              const globalIdx = matchingRoutes.length + bookingIdx;
              const isHighlighted = boundedIndex === globalIdx;
              return (
                <li key={booking.id}>
                  <QuickJumpResultRow
                    isHighlighted={isHighlighted}
                    icon={
                      <CalendarCheck
                        className={cn(
                          'h-[18px] w-[18px] shrink-0',
                          isHighlighted ? 'text-rosewood' : 'text-taupe',
                        )}
                        aria-hidden="true"
                      />
                    }
                    title={booking.client_name}
                    subtitle={`${booking.service_name_snapshot}, ${formatManilaDate(booking.start_at)}`}
                    subtitleClassName="tabular-nums"
                    trailing={
                      <span className="font-mono text-xs tracking-[0.01em] text-taupe tabular-nums">
                        {booking.reference_code}
                      </span>
                    }
                    onMouseEnter={() => onHighlight(globalIdx)}
                    onClick={() => onInspectBooking(booking.id)}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        !normalizedQuery && (
          <div>
            <p className="px-2.5 pb-1.5 text-[0.6875rem] font-semibold tracking-[0.02em] text-taupe/90">
              Active bookings
            </p>
            <PortalEmptyState
              compact
              framed={false}
              icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
              title="No active bookings yet"
              description="Upcoming and pending client bookings will appear here for quick access."
            />
          </div>
        )
      )}
    </div>
  );
}
