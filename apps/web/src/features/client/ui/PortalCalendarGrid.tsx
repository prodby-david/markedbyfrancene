import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  CALENDAR_NUMBER_PALETTE,
  USER_CALENDAR_LEGEND_ITEMS,
} from '../../../shared/constants/calendarPalette';
import { cn } from '../../../shared/lib/cn';
import {
  SHORT_WEEKDAYS,
  formatManilaIsoDate,
  formatManilaShortDay,
} from '../../../shared/lib/datetime';
import { CalendarColorLegend } from '../../../shared/ui/CalendarColorLegend';
import { PortalEmptyState } from '../../../shared/ui/PortalEmptyState';
import { Skeleton } from '../../../shared/ui/Skeleton';
import { portalIconButtonClassName } from '../../../shared/ui/portalControlStyles';
import type { PortalCalendarGridProps } from '../types/clientFeature.types';

export function PortalCalendarGrid({
  monthLabel,
  cells,
  selectedDate,
  disabled = false,
  isLoading = false,
  isError = false,
  variant = 'default',
  onPrevMonth,
  onNextMonth,
  onSelectDate,
  onRetry,
}: PortalCalendarGridProps) {
  const isCompact = variant === 'compact';
  const todayIso = formatManilaIsoDate(new Date());

  return (
    <div className="min-w-0">
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-2',
          !isCompact && 'border-b border-border-warm pb-3',
        )}
      >
        {isCompact ? (
          <span className="min-w-0 truncate text-xs font-semibold text-espresso tabular-nums">
            {monthLabel}
          </span>
        ) : (
          <h2 className="min-w-0 truncate font-sans text-sm font-semibold text-espresso tabular-nums">
            {monthLabel}
          </h2>
        )}
        <div className="inline-flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={disabled}
            onClick={onPrevMonth}
            aria-label="Previous month"
            className={portalIconButtonClassName}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={onNextMonth}
            aria-label="Next month"
            className={portalIconButtonClassName}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className={cn(
          'grid grid-cols-7 gap-1 text-center font-medium text-taupe',
          isCompact ? 'mt-3 text-[11px]' : 'mt-4 text-xs',
        )}
      >
        {SHORT_WEEKDAYS.map((day) => (
          <div key={day} className="py-1">
            {day}
          </div>
        ))}
      </div>

      {isError ? (
        <div className="mt-2">
          <PortalEmptyState
            compact
            framed={false}
            icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
            title="Unable to load monthly availability"
            description="Could not check open dates for this month right now."
            actionLabel={onRetry ? 'Reload calendar' : undefined}
            onAction={onRetry}
          />
        </div>
      ) : isLoading ? (
        <div aria-hidden="true" className="mt-1 grid grid-cols-7 gap-1">
          {Array.from({ length: 35 }, (_, idx) => (
            <Skeleton
              key={idx}
              className={cn('w-full', isCompact ? 'h-9' : 'h-10')}
            />
          ))}
        </div>
      ) : (
        <>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((cell) => {
              const isPast = cell.isoDate < todayIso;

              if (!cell.isCurrentMonth || isPast) {
                return (
                  <button
                    key={cell.isoDate}
                    type="button"
                    disabled
                    aria-label={
                      cell.isCurrentMonth
                        ? formatManilaShortDay(cell.isoDate)
                        : undefined
                    }
                    className={cn(
                      'flex items-center justify-center rounded-md text-xs tabular-nums disabled:cursor-not-allowed',
                      isCompact ? 'h-9' : 'h-10',
                      CALENDAR_NUMBER_PALETTE.past.compactCellClassName,
                    )}
                  >
                    {cell.dayNumber}
                  </button>
                );
              }

              const isSelected = cell.isoDate === selectedDate;
              const interactive = cell.isSelectable;
              const isBooked = cell.status === 'booked';
              const isToday = cell.isoDate === todayIso;
              const toneStyle = isSelected
                ? CALENDAR_NUMBER_PALETTE.selected
                : interactive
                  ? CALENDAR_NUMBER_PALETTE.open
                  : isBooked
                    ? CALENDAR_NUMBER_PALETTE.closed
                    : CALENDAR_NUMBER_PALETTE.rest;

              const statusLabel = isBooked
                ? 'Booked'
                : interactive
                  ? cell.openSlotsCount === 1
                    ? 'Available, 1 open time'
                    : cell.openSlotsCount > 1
                      ? `Available, ${cell.openSlotsCount} open times`
                      : 'Available'
                  : 'Unavailable';

              return (
                <button
                  key={cell.isoDate}
                  type="button"
                  disabled={!interactive || disabled}
                  aria-pressed={isSelected}
                  aria-label={`${formatManilaShortDay(cell.isoDate)} — ${statusLabel}`}
                  title={statusLabel}
                  onClick={() => onSelectDate(cell.isoDate)}
                  className={cn(
                    'flex items-center justify-center rounded-md text-xs tabular-nums transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rosewood disabled:cursor-not-allowed',
                    isCompact ? 'h-9' : 'h-10',
                    disabled && 'opacity-55',
                    toneStyle.compactCellClassName,
                    interactive && !disabled && 'cursor-pointer',
                    isToday &&
                      !isSelected &&
                      'ring-1 ring-espresso/40 ring-inset',
                  )}
                >
                  {cell.dayNumber}
                </button>
              );
            })}
          </div>

          <CalendarColorLegend
            items={USER_CALENDAR_LEGEND_ITEMS}
            compact
            className={cn(
              'border-t border-border-warm/60 pt-3',
              isCompact ? 'mt-3' : 'mt-4',
            )}
          />
        </>
      )}
    </div>
  );
}
