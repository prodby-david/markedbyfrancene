import { AlertTriangle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { formatManilaDateTime } from '../../../../shared/lib/datetime';
import type { ScheduleConflictsBannerProps } from '../../types/schedule.types';
import { adminAccordionVariants } from '../../utils/adminMotion';
import { BookingStatusBadge } from '../../../../shared/ui/BookingStatusBadge';

export function ScheduleConflictsBanner({
  conflicts,
  onDismiss,
}: ScheduleConflictsBannerProps) {
  return (
    <AnimatePresence initial={false}>
      {conflicts.length > 0 && (
        <motion.section
          key="schedule-conflicts"
          role="alert"
          initial="collapsed"
          animate="expanded"
          exit="collapsed"
          variants={adminAccordionVariants}
          className="overflow-hidden"
        >
          <div className="rounded-lg border border-rosewood bg-blush-100/75 p-4 text-espresso sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-rosewood"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-sans text-sm font-semibold text-rosewood tabular-nums">
                    Existing bookings protected ({conflicts.length})
                  </h2>
                  <p className="mt-1 text-xs font-normal leading-[1.45] text-espresso">
                    Schedule updates do not automatically cancel existing bookings.
                    Contact these clients directly or update their bookings from
                    Bookings:
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss schedule conflict notice"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-rosewood transition-colors hover:bg-blush-400/20 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <ul className="mt-3 divide-y divide-rosewood/20 border-t border-rosewood/20 text-xs">
              {conflicts.map((booking) => (
                <li
                  key={booking.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <div className="min-w-0">
                    <span className="font-mono font-semibold text-espresso tabular-nums">
                      {booking.reference_code}
                    </span>{' '}
                    <span className="text-espresso">{booking.client_name}</span>{' '}
                    <span className="text-taupe">
                      ({booking.service_name_snapshot})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="text-taupe">
                      {formatManilaDateTime(booking.start_at)}
                    </span>
                    <BookingStatusBadge status={booking.status} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
