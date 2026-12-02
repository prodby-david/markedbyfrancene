import { CalendarCheck, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { cn } from '../../../lib/cn';
import { formatManilaDate } from '../../../lib/datetime';
import { getAdminNavBadgeCount } from '../data/adminNavigation';
import { useQuickJumpSearch } from '../hooks/useQuickJumpSearch';
import type { AdminQuickJumpModalProps } from '../types/adminFeature.types';
import { adminTabPillTransition } from '../utils/adminMotion';
import { AdminModal } from './AdminModal';
import { AdminNavIcon } from './AdminNavIcon';

function QuickJumpBody({
  bookings,
  pendingVerificationsCount,
  unclaimedRewardsCount,
  onClose,
  onNavigateRoute,
  onInspectBooking,
}: Omit<AdminQuickJumpModalProps, 'isOpen'>) {
  const {
    query,
    normalizedQuery,
    matchingRoutes,
    matchingBookings,
    totalResults,
    boundedIndex,
    setActiveIndex,
    handleQueryChange,
    handleKeyDown,
  } = useQuickJumpSearch(bookings, onNavigateRoute, onInspectBooking);

  const badgeCounts = { pendingVerificationsCount, unclaimedRewardsCount };

  return (
    <div className="flex max-h-[82dvh] flex-col overflow-hidden rounded-lg border border-border-warm/85 bg-cream text-espresso">
      <div className="flex items-center gap-3 border-b border-border-warm/75 bg-cream px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-taupe" aria-hidden="true" />
        <label htmlFor="admin-quick-jump-input" className="sr-only">
          Jump to an admin section or search bookings
        </label>
        <input
          id="admin-quick-jump-input"
          type="search"
          autoFocus
          value={query}
          onChange={(event) => handleQueryChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Jump to a page or find a client booking..."
          className="h-10 flex-1 bg-transparent text-base text-espresso caret-rosewood placeholder:text-taupe focus-visible:outline-none sm:text-sm"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick jump"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border-warm bg-cream text-espresso transition-colors hover:border-rosewood hover:bg-sand/70 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {totalResults === 0 ? (
          <PortalEmptyState
            compact
            framed={false}
            icon={<Search className="h-4 w-4" aria-hidden="true" />}
            title="No matching pages or bookings"
            description="Try a section name like Schedule or Loyalty, or search a client name or reference code."
          />
        ) : (
          <div className="space-y-4">
            {matchingRoutes.length > 0 && (
              <div>
                <p className="px-2.5 pb-1.5 text-xs font-medium text-taupe">
                  Artist desk sections
                </p>
                <ul className="space-y-0.5">
                  {matchingRoutes.map((item, idx) => {
                    const isHighlighted = boundedIndex === idx;
                    const badgeCount = getAdminNavBadgeCount(
                      item.icon,
                      badgeCounts,
                    );
                    return (
                      <li key={item.to}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => onNavigateRoute(item.to)}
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
                            <AdminNavIcon
                              icon={item.icon}
                              className={
                                isHighlighted ? 'text-rosewood' : 'text-taupe'
                              }
                            />
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium text-espresso">
                                {item.label}
                              </span>
                              <span className="block truncate text-xs text-taupe">
                                {item.description}
                              </span>
                            </span>
                          </span>
                          {badgeCount > 0 && (
                            <span className="relative z-10 inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-blush-100 px-1.5 py-0.5 text-xs font-medium text-rosewood tabular-nums">
                              {badgeCount}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {matchingBookings.length > 0 ? (
              <div>
                <p className="px-2.5 pb-1.5 text-xs font-medium text-taupe">
                  {normalizedQuery ? 'Matching bookings' : 'Active bookings'}
                </p>
                <ul className="space-y-0.5">
                  {matchingBookings.map((booking, bookingIdx) => {
                    const globalIdx = matchingRoutes.length + bookingIdx;
                    const isHighlighted = boundedIndex === globalIdx;
                    return (
                      <li key={booking.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(globalIdx)}
                          onClick={() => onInspectBooking(booking.id)}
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
                            <CalendarCheck
                              className={cn(
                                'h-[18px] w-[18px] shrink-0',
                                isHighlighted ? 'text-rosewood' : 'text-taupe',
                              )}
                              aria-hidden="true"
                            />
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium text-espresso">
                                {booking.client_name}
                              </span>
                              <span className="block truncate text-xs text-taupe">
                                {booking.service_name_snapshot},{' '}
                                {formatManilaDate(booking.start_at)}
                              </span>
                            </span>
                          </span>
                          <span className="relative z-10 shrink-0 font-mono text-xs text-taupe tabular-nums">
                            {booking.reference_code}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              !normalizedQuery && (
                <div>
                  <p className="px-2.5 pb-1.5 text-xs font-medium text-taupe">
                    Active bookings
                  </p>
                  <p className="px-3 py-2 text-xs text-taupe">
                    No active bookings yet.
                  </p>
                </div>
              )
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-warm/75 bg-sand/25 px-4 py-2.5 text-xs text-taupe">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-border-warm/85 bg-cream px-1.5 py-0.5 font-sans text-xs leading-none text-espresso">
              ↑↓
            </kbd>
            <span>move</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-border-warm/85 bg-cream px-1.5 py-0.5 font-sans text-xs leading-none text-espresso">
              ↵
            </kbd>
            <span>open</span>
          </span>
          <span className="hidden items-center gap-1 sm:inline-flex">
            <kbd className="rounded border border-border-warm/85 bg-cream px-1.5 py-0.5 font-sans text-xs leading-none text-espresso">
              [
            </kbd>
            <span>rail</span>
          </span>
        </div>
        <span className="inline-flex items-center gap-1">
          <kbd className="rounded border border-border-warm/85 bg-cream px-1.5 py-0.5 font-sans text-xs leading-none text-espresso">
            Esc
          </kbd>
          <span>close</span>
        </span>
      </div>
    </div>
  );
}

export function AdminQuickJumpModal(props: AdminQuickJumpModalProps) {
  const { isOpen, onClose, ...bodyProps } = props;

  return (
    <AdminModal
      isOpen={isOpen}
      ariaLabel="Quick jump navigation"
      align="top"
      manageScrollAndEscape={false}
      onClose={onClose}
    >
      <QuickJumpBody onClose={onClose} {...bodyProps} />
    </AdminModal>
  );
}
