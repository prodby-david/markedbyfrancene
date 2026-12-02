import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { portalIconButtonClassName } from '../../../../components/ui/portalControlStyles';
import { PortalEmptyState } from '../../../../components/ui/PortalEmptyState';
import { Skeleton } from '../../../../components/ui/Skeleton';
import { cn } from '../../../../lib/cn';
import {
  formatManilaShortDay,
  formatManilaStartTime,
  SHORT_WEEKDAYS,
} from '../../../../lib/datetime';
import type { BookDateSlotStepProps } from '../../types/clientFeature.types';

export function BookDateSlotStep({
  monthLabel,
  cells,
  selectedDate,
  selectedSlotUtc,
  slots,
  slotsLoading,
  slotsError,
  onPrevMonth,
  onNextMonth,
  onSelectDate,
  onSelectSlot,
  onRetrySlots,
}: BookDateSlotStepProps) {
  return (
    <section
      aria-label="Pick session date and time"
      className="grid grid-cols-1 divide-y divide-border-warm overflow-hidden rounded-lg border border-border-warm bg-cream lg:grid-cols-12 lg:divide-x lg:divide-y-0"
    >
      <div className="p-5 lg:col-span-6">
        <div className="flex items-center justify-between gap-2 border-b border-border-warm pb-3">
          <h2 className="font-sans text-sm font-semibold text-espresso tabular-nums">
            {monthLabel}
          </h2>
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrevMonth}
              aria-label="Previous month"
              className={portalIconButtonClassName}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onNextMonth}
              aria-label="Next month"
              className={portalIconButtonClassName}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-medium text-taupe">
          {SHORT_WEEKDAYS.map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1">
          {cells.map((cell) => {
            const isSelected = cell.isoDate === selectedDate;
            const interactive = cell.isCurrentMonth && cell.isSelectable;
            return (
              <button
                key={cell.isoDate}
                type="button"
                disabled={!interactive}
                aria-pressed={isSelected}
                onClick={() => onSelectDate(cell.isoDate)}
                className={cn(
                  'flex h-10 items-center justify-center rounded-md text-xs font-medium tabular-nums transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rosewood disabled:cursor-not-allowed',
                  !cell.isCurrentMonth && 'bg-transparent text-taupe/40',
                  cell.isCurrentMonth &&
                    !cell.isSelectable &&
                    'bg-sand/70 text-taupe/70 line-through',
                  interactive &&
                    !isSelected &&
                    'bg-transparent text-espresso hover:bg-blush-100 hover:text-rosewood cursor-pointer',
                  isSelected && 'bg-rosewood font-semibold text-cream cursor-pointer',
                )}
              >
                {cell.dayNumber}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-5 lg:col-span-6">
        <div className="flex items-center gap-2 border-b border-border-warm pb-3">
          <Clock className="h-4 w-4 text-rosewood" aria-hidden="true" />
          <h2 className="font-sans text-sm font-semibold text-espresso">
            {selectedDate
              ? `Open times on ${formatManilaShortDay(selectedDate)}`
              : 'Open times (Asia/Manila)'}
          </h2>
        </div>

        <div className="mt-4">
          {!selectedDate ? (
            <PortalEmptyState
              compact
              framed={false}
              title="Select a calendar date"
              description="Choose any upcoming Asia/Manila date on the calendar to inspect open time slots."
            />
          ) : slotsError ? (
            <PortalEmptyState
              compact
              framed={false}
              title="Unable to load live slots"
              description="Could not fetch open times for this date right now."
              actionLabel="Retry"
              onAction={onRetrySlots}
            />
          ) : slotsLoading ? (
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: 6 }, (_, idx) => (
                <Skeleton key={idx} className="h-10 w-full" />
              ))}
            </div>
          ) : slots.length === 0 ? (
            <PortalEmptyState
              compact
              framed={false}
              title="No open slots on this date"
              description="Pick another calendar date or adjust your add-ons."
            />
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
              {slots.map((slot) => {
                const isSelected = selectedSlotUtc === slot.start_at_utc;
                return (
                  <button
                    key={slot.start_at_utc}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectSlot(slot.start_at_utc)}
                    className={cn(
                      'h-10 rounded-md border px-3 text-xs font-medium tabular-nums transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer',
                      isSelected
                        ? 'border-espresso bg-espresso font-semibold text-cream'
                        : 'border-border-warm bg-cream text-espresso hover:border-rosewood hover:bg-blush-100/50',
                    )}
                  >
                    {slot.start_at_utc
                      ? formatManilaStartTime(slot.start_at_utc)
                      : slot.start_at_manila}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
