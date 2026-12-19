import { CALENDAR_NUMBER_PALETTE } from '../../../../shared/constants/calendarPalette';
import { cn } from '../../../../shared/lib/cn';
import { formatManilaDate } from '../../../../shared/lib/datetime';
import { DAY_STATUS_META } from '../../constants/scheduleConstants';
import type { ScheduleCalendarDayCellProps } from '../../types/schedule.types';

export function ScheduleCalendarDayCell({
  day,
  isActiveSingle,
  onDayClick,
}: ScheduleCalendarDayCellProps) {
  if (!day.isCurrentMonth) {
    return (
      <div
        aria-hidden="true"
        className="flex min-h-14 min-w-0 flex-col justify-between rounded-md border border-transparent bg-sand/15 p-1.5 opacity-45 sm:min-h-22 sm:p-2.5 lg:min-h-24"
      >
        <span
          className={cn(
            'text-sm leading-none tabular-nums sm:text-base',
            CALENDAR_NUMBER_PALETTE.past.numberClassName,
          )}
        >
          {day.dayNumber}
        </span>
      </div>
    );
  }

  if (day.isPast) {
    const pastTone = CALENDAR_NUMBER_PALETTE.past;
    const formattedDate = formatManilaDate(`${day.isoDate}T04:00:00Z`);

    return (
      <button
        type="button"
        disabled
        aria-label={`${formattedDate}, past date`}
        className={cn(
          'flex min-h-14 min-w-0 cursor-not-allowed flex-col justify-between rounded-md border p-1.5 text-left sm:min-h-22 sm:p-2.5 lg:min-h-24',
          pastTone.cellClassName,
        )}
      >
        <span
          className={cn(
            'text-sm leading-none tabular-nums sm:text-base',
            pastTone.numberClassName,
          )}
        >
          {day.dayNumber}
        </span>
      </button>
    );
  }

  const statusMeta = DAY_STATUS_META[day.effectiveKind];
  const toneStyle = CALENDAR_NUMBER_PALETTE[statusMeta.tone];
  const formattedDate = formatManilaDate(`${day.isoDate}T04:00:00Z`);
  const noteText = day.override?.reason?.trim() ?? '';
  const noteAriaSuffix = noteText ? `, ${noteText}` : '';

  return (
    <button
      type="button"
      aria-label={`${formattedDate}, ${statusMeta.label}${noteAriaSuffix}`}
      title={noteText || statusMeta.label}
      onClick={() => onDayClick(day.isoDate)}
      className={cn(
        'group relative flex min-h-14 min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-md border p-1.5 text-left transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rosewood sm:min-h-22 sm:p-2.5 lg:min-h-24',
        toneStyle.cellClassName,
        day.isToday && !isActiveSingle && 'ring-1 ring-espresso/55 ring-inset',
        isActiveSingle &&
          'border-espresso ring-2 ring-espresso ring-offset-1 ring-offset-cream',
      )}
    >
      <div className="flex w-full items-start justify-between gap-1">
        <span className="inline-flex items-center gap-1.5 leading-none tabular-nums">
          <span
            className={cn(
              'text-sm leading-none sm:text-base',
              toneStyle.numberClassName,
            )}
          >
            {day.dayNumber}
          </span>
          {day.isToday && (
            <span className="hidden rounded-sm bg-espresso px-1.5 py-0.5 text-[0.625rem] font-semibold leading-none text-cream md:inline-block">
              Today
            </span>
          )}
        </span>
      </div>

      {noteText && (
        <span className="block w-full truncate text-[11px] leading-tight text-taupe">
          {noteText}
        </span>
      )}
    </button>
  );
}
