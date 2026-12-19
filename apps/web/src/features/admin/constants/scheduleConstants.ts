import type { AvailabilityRuleInput } from '../../../shared/types/admin.types';
import type {
  DayStatusMeta,
  EffectiveDayKind,
  WeekdayIndex,
} from '../types/schedule.types';

export const SCHEDULE_WEEKDAYS: readonly string[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const WEEKDAY_INDICES: readonly WeekdayIndex[] = [0, 1, 2, 3, 4, 5, 6];

export const DEFAULT_OPEN_TIME = '08:00';
export const DEFAULT_CLOSE_TIME = '18:00';
export const SCHEDULE_NOTE_MAX_LENGTH = 255;

export const DAY_STATUS_META: Record<EffectiveDayKind, DayStatusMeta> = {
  weekly_open: {
    label: 'Open',
    shortLabel: 'Open',
    tone: 'open',
    badgeVariant: 'sand',
  },
  custom_hours: {
    label: 'Custom hours',
    shortLabel: 'Custom',
    tone: 'custom',
    badgeVariant: 'champagne',
  },
  closed_override: {
    label: 'Closed',
    shortLabel: 'Closed',
    tone: 'closed',
    badgeVariant: 'blush',
  },
  weekly_rest: {
    label: 'Rest day',
    shortLabel: 'Rest',
    tone: 'rest',
    badgeVariant: 'sand',
  },
};

export function createDefaultWeeklyRules(): AvailabilityRuleInput[] {
  return WEEKDAY_INDICES.map((dayOfWeek) => ({
    day_of_week: dayOfWeek,
    is_active: dayOfWeek !== 1,
    start_time: DEFAULT_OPEN_TIME,
    end_time: DEFAULT_CLOSE_TIME,
  }));
}
