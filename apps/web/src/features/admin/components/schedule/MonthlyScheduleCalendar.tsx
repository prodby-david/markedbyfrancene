import { ADMIN_CALENDAR_LEGEND_ITEMS } from '../../../../shared/constants/calendarPalette';
import { SHORT_WEEKDAYS } from '../../../../shared/lib/datetime';
import { CalendarColorLegend } from '../../../../shared/ui/CalendarColorLegend';
import type { MonthlyScheduleCalendarProps } from '../../types/schedule.types';
import { ScheduleCalendarDayCell } from './ScheduleCalendarDayCell';
import { ScheduleCalendarHeader } from './ScheduleCalendarHeader';

export function MonthlyScheduleCalendar({
  monthKey,
  monthDirection,
  monthLabel,
  isCurrentManilaMonth,
  days,
  summary,
  activeDateIso,
  onPreviousMonth,
  onNextMonth,
  onGoToToday,
  onDayClick,
}: MonthlyScheduleCalendarProps) {
  const hasUpcomingDays =
    summary.openCount + summary.closedCount + summary.restCount > 0;

  return (
    <section
      aria-label="Monthly availability calendar"
      className="overflow-hidden rounded-lg border border-border-warm/70 bg-cream"
    >
      <ScheduleCalendarHeader
        monthKey={monthKey}
        monthDirection={monthDirection}
        monthLabel={monthLabel}
        isCurrentManilaMonth={isCurrentManilaMonth}
        summary={summary}
        hasUpcomingDays={hasUpcomingDays}
        onPreviousMonth={onPreviousMonth}
        onNextMonth={onNextMonth}
        onGoToToday={onGoToToday}
      />

      <div className="p-3 sm:p-5">
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-taupe sm:gap-1.5 lg:gap-2">
          {SHORT_WEEKDAYS.map((weekday) => (
            <div key={weekday} className="py-1">
              {weekday}
            </div>
          ))}
        </div>

        <div className="mt-1.5 grid grid-cols-7 gap-1 sm:gap-1.5 lg:gap-2">
          {days.map((day) => (
            <ScheduleCalendarDayCell
              key={day.isoDate}
              day={day}
              isActiveSingle={activeDateIso === day.isoDate}
              onDayClick={onDayClick}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-warm/60 bg-sand/25 px-4 py-3 text-xs text-taupe sm:px-5">
        <CalendarColorLegend
          items={ADMIN_CALENDAR_LEGEND_ITEMS}
          ariaLabel="Schedule status legend"
        />
        <span className="text-[0.6875rem]">
          Click an upcoming date to edit hours or mark closed
        </span>
      </div>
    </section>
  );
}
