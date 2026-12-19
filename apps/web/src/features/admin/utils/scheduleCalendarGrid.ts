import {
  buildMonthGridDates,
  type CalendarGridDate,
} from '../../../shared/lib/calendarGrid';
import { formatManilaClockRange } from '../../../shared/lib/datetime';
import type {
  AvailabilityOverride,
  AvailabilityRule,
} from '../../../shared/types/admin.types';
import {
  DEFAULT_CLOSE_TIME,
  DEFAULT_OPEN_TIME,
} from '../constants/scheduleConstants';
import type {
  EffectiveDayKind,
  MonthScheduleSummary,
  MonthlyCalendarDay,
  ScheduleDayEditMode,
  WeekdayIndex,
} from '../types/schedule.types';
import { normalizeTimeHHMM } from './scheduleValidation';

function buildDayCell(
  cell: CalendarGridDate,
  todayIso: string,
  rulesByDay: Map<WeekdayIndex, AvailabilityRule[]>,
  overridesByDate: Map<string, AvailabilityOverride>,
): MonthlyCalendarDay {
  const { isoDate, dayNumber, dayOfWeek: weekday, isCurrentMonth } = cell;
  const isPast = isoDate < todayIso;

  if (isPast) {
    return {
      isoDate,
      dayNumber,
      weekday,
      isCurrentMonth,
      isToday: false,
      isPast: true,
      effectiveKind: 'weekly_rest',
      isOpen: false,
      hasRule: false,
      startTime: null,
      endTime: null,
      override: null,
      rule: null,
    };
  }

  const override = overridesByDate.get(isoDate) ?? null;
  const dayRules = rulesByDay.get(weekday) ?? [];
  const activeRules = dayRules.filter((rule) => rule.is_active);
  const primaryRule = activeRules[0] ?? dayRules[0] ?? null;
  const hasRule = dayRules.length > 0;

  let effectiveKind: EffectiveDayKind;
  let isOpen = false;
  let startTime: string | null = null;
  let endTime: string | null = null;

  if (override) {
    if (override.is_closed || !override.start_time || !override.end_time) {
      effectiveKind = 'closed_override';
    } else {
      effectiveKind = 'custom_hours';
      isOpen = true;
      startTime = normalizeTimeHHMM(override.start_time);
      endTime = normalizeTimeHHMM(override.end_time);
    }
  } else if (activeRules.length > 0) {
    effectiveKind = 'weekly_open';
    isOpen = true;
    startTime = normalizeTimeHHMM(activeRules[0].start_time);
    endTime = normalizeTimeHHMM(activeRules[0].end_time);
  } else {
    effectiveKind = 'weekly_rest';
  }

  return {
    isoDate,
    dayNumber,
    weekday,
    isCurrentMonth,
    isToday: isoDate === todayIso,
    isPast: false,
    effectiveKind,
    isOpen,
    hasRule,
    startTime,
    endTime,
    override,
    rule: primaryRule,
  };
}

export function buildMonthlyScheduleDays(
  year: number,
  month: number,
  rules: AvailabilityRule[],
  overrides: AvailabilityOverride[],
  todayIso: string,
): MonthlyCalendarDay[] {
  const rulesByDay = new Map<WeekdayIndex, AvailabilityRule[]>();
  for (const rule of rules) {
    const existing = rulesByDay.get(rule.day_of_week) ?? [];
    existing.push(rule);
    rulesByDay.set(rule.day_of_week, existing);
  }

  const overridesByDate = new Map<string, AvailabilityOverride>();
  for (const override of overrides) {
    overridesByDate.set(override.date, override);
  }

  return buildMonthGridDates(year, month, {
    trailingMode: 'complete-week',
  }).map((cell) => buildDayCell(cell, todayIso, rulesByDay, overridesByDate));
}

export function summarizeMonthDays(
  days: MonthlyCalendarDay[],
): MonthScheduleSummary {
  let openCount = 0;
  let closedCount = 0;
  let restCount = 0;
  let customHoursCount = 0;

  for (const day of days) {
    if (!day.isCurrentMonth || day.isPast) {
      continue;
    }
    if (day.effectiveKind === 'custom_hours') {
      openCount += 1;
      customHoursCount += 1;
    } else if (day.effectiveKind === 'weekly_open') {
      openCount += 1;
    } else if (day.effectiveKind === 'closed_override') {
      closedCount += 1;
    } else {
      restCount += 1;
    }
  }

  return {
    openCount,
    closedCount,
    restCount,
    customHoursCount,
  };
}

export function getScheduleDayEditorMeta(day: MonthlyCalendarDay): {
  initialMode: ScheduleDayEditMode;
  initialStart: string;
  initialEnd: string;
  sourceDescription: string;
  weeklyFallbackLabel: string;
} {
  const initialMode: ScheduleDayEditMode = day.override
    ? day.override.is_closed
      ? 'closed'
      : 'custom_hours'
    : day.isOpen
      ? 'closed'
      : 'custom_hours';

  const initialStart = day.override?.start_time
    ? normalizeTimeHHMM(day.override.start_time)
    : day.rule?.start_time
      ? normalizeTimeHHMM(day.rule.start_time)
      : DEFAULT_OPEN_TIME;

  const initialEnd = day.override?.end_time
    ? normalizeTimeHHMM(day.override.end_time)
    : day.rule?.end_time
      ? normalizeTimeHHMM(day.rule.end_time)
      : DEFAULT_CLOSE_TIME;

  const sourceDescription = day.override
    ? day.override.is_closed
      ? 'Marked closed for this date.'
      : day.startTime && day.endTime
        ? `Custom hours: ${formatManilaClockRange(day.startTime, day.endTime)}`
        : 'Custom schedule active for this date.'
    : day.rule?.is_active
      ? `Weekly hours: ${formatManilaClockRange(day.rule.start_time, day.rule.end_time)}`
      : day.hasRule
        ? 'Weekly rest day (no open slots).'
        : 'No weekly hours configured yet.';

  const weeklyFallbackLabel = day.rule?.is_active
    ? `Follow weekly hours (${formatManilaClockRange(day.rule.start_time, day.rule.end_time)})`
    : 'Follow weekly rest day';

  return {
    initialMode,
    initialStart,
    initialEnd,
    sourceDescription,
    weeklyFallbackLabel,
  };
}
