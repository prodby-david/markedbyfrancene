import type {
  AvailabilityOverride,
  AvailabilityRule,
  AvailabilityRuleInput,
  ScheduleConflictBooking,
  UpsertAvailabilityOverridePayload,
} from '../../../shared/types/admin.types';
import type {
  BadgeVariant,
  CalendarToneKey,
} from '../../../shared/types/ui.types';

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type WeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type EffectiveDayKind =
  | 'weekly_open'
  | 'custom_hours'
  | 'closed_override'
  | 'weekly_rest';

export type ScheduleDayEditMode = 'custom_hours' | 'closed' | 'reset';

export type ScheduleModalState =
  | { kind: 'none' }
  | { kind: 'day'; isoDate: string }
  | { kind: 'weekly' };

export interface MonthlyCalendarDay {
  isoDate: string;
  dayNumber: number;
  weekday: WeekdayIndex;
  isCurrentMonth: boolean;
  isToday: boolean;
  isPast: boolean;
  effectiveKind: EffectiveDayKind;
  isOpen: boolean;
  hasRule: boolean;
  startTime: string | null;
  endTime: string | null;
  override: AvailabilityOverride | null;
  rule: AvailabilityRule | null;
}

export interface MonthScheduleSummary {
  openCount: number;
  closedCount: number;
  restCount: number;
  customHoursCount: number;
}

export interface DayStatusMeta {
  label: string;
  shortLabel: string;
  tone: CalendarToneKey;
  badgeVariant: BadgeVariant;
}

export interface ScheduleConflictsBannerProps {
  conflicts: ScheduleConflictBooking[];
  onDismiss: () => void;
}

export interface MonthlyScheduleCalendarProps {
  monthKey: string;
  monthDirection: number;
  monthLabel: string;
  isCurrentManilaMonth: boolean;
  days: MonthlyCalendarDay[];
  summary: MonthScheduleSummary;
  activeDateIso: string | null;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onGoToToday: () => void;
  onDayClick: (isoDate: string) => void;
}

export interface ScheduleDayEditorProps {
  day: MonthlyCalendarDay;
  isSaving: boolean;
  onCancel: () => void;
  onSaveDateSchedule: (
    payload: UpsertAvailabilityOverridePayload,
  ) => Promise<void>;
  onResetToWeekly: (overrideId: string) => Promise<void>;
}

export interface WeeklyHoursEditorProps {
  rules: AvailabilityRule[];
  isSaving: boolean;
  onCancel: () => void;
  onSaveRules: (rules: AvailabilityRuleInput[]) => Promise<void>;
}

export interface ScheduleRadioOptionProps {
  name: string;
  value: string;
  label: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  tone?: 'default' | 'accent';
  onSelect: () => void;
}

export interface ScheduleCalendarHeaderProps {
  monthKey: string;
  monthDirection: number;
  monthLabel: string;
  isCurrentManilaMonth: boolean;
  summary: MonthScheduleSummary;
  hasUpcomingDays: boolean;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onGoToToday: () => void;
}

export interface ScheduleCalendarDayCellProps {
  day: MonthlyCalendarDay;
  isActiveSingle: boolean;
  onDayClick: (isoDate: string) => void;
}

export interface AdminScheduleModalsProps {
  activeModal: ScheduleModalState;
  activeModalDay: MonthlyCalendarDay | null;
  rules: AvailabilityRule[];
  isSaving: boolean;
  onCloseModal: () => void;
  onSaveDateSchedule: (
    payload: UpsertAvailabilityOverridePayload,
  ) => Promise<void>;
  onResetDateSchedule: (overrideId: string) => Promise<void>;
  onSaveWeeklyRules: (rules: AvailabilityRuleInput[]) => Promise<void>;
}
