import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { portalCompactIconButtonClassName } from '../../../../shared/ui/portalControlStyles';
import type { ScheduleCalendarHeaderProps } from '../../types/schedule.types';

export function ScheduleCalendarHeader({
  monthKey,
  monthDirection,
  monthLabel,
  isCurrentManilaMonth,
  summary,
  hasUpcomingDays,
  onPreviousMonth,
  onNextMonth,
  onGoToToday,
}: ScheduleCalendarHeaderProps) {
  return (
    <div className="border-b border-border-warm/60 px-4 py-3.5 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={onPreviousMonth}
                aria-label="Previous month"
                className={portalCompactIconButtonClassName}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onNextMonth}
                aria-label="Next month"
                className={portalCompactIconButtonClassName}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-hidden px-1">
              <AnimatePresence mode="wait" initial={false}>
                <motion.h2
                  key={monthKey}
                  initial={{ opacity: 0, x: monthDirection > 0 ? 10 : -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: monthDirection > 0 ? -10 : 10 }}
                  transition={{ duration: 0.16 }}
                  className="font-display text-xl font-semibold leading-tight tracking-tight text-espresso sm:text-2xl"
                >
                  {monthLabel}
                </motion.h2>
              </AnimatePresence>
            </div>

            {!isCurrentManilaMonth && (
              <PortalButton variant="secondary" size="sm" onClick={onGoToToday}>
                Today
              </PortalButton>
            )}
          </div>

          {hasUpcomingDays ? (
            <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-taupe tabular-nums">
              <span>{summary.openCount} open</span>
              {summary.customHoursCount > 0 && (
                <span>{summary.customHoursCount} custom</span>
              )}
              {summary.closedCount > 0 && (
                <span>{summary.closedCount} closed</span>
              )}
              <span>{summary.restCount} rest</span>
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-taupe">
              Past dates are archived and view-only
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
