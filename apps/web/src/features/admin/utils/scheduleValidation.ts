import type {
  AvailabilityRuleInput,
  UpsertAvailabilityOverridePayload,
} from '../../../shared/types/admin.types';
import {
  DEFAULT_CLOSE_TIME,
  DEFAULT_OPEN_TIME,
  SCHEDULE_NOTE_MAX_LENGTH,
  SCHEDULE_WEEKDAYS,
} from '../constants/scheduleConstants';
import type { ValidationResult } from '../types/schedule.types';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function normalizeTimeHHMM(raw: string): string {
  const trimmed = raw.trim();
  return trimmed.length >= 5 ? trimmed.slice(0, 5) : trimmed;
}

function isValidTimeHHMM(raw: string): boolean {
  return TIME_PATTERN.test(normalizeTimeHHMM(raw));
}

export function validateTimeRange(
  startTime: string,
  endTime: string,
  labelPrefix = 'End time',
): string | null {
  const start = normalizeTimeHHMM(startTime);
  const end = normalizeTimeHHMM(endTime);
  if (!isValidTimeHHMM(start) || !isValidTimeHHMM(end)) {
    return 'Enter valid start and end times.';
  }
  if (end <= start) {
    return `${labelPrefix} must be later than start time.`;
  }
  return null;
}

export function validateScheduleNote(note: string): string | null {
  if (note.trim().length > SCHEDULE_NOTE_MAX_LENGTH) {
    return `Note must be ${SCHEDULE_NOTE_MAX_LENGTH} characters or fewer.`;
  }
  return null;
}

export function validateDateScheduleForm(input: {
  date: string;
  isClosed: boolean;
  startTime: string;
  endTime: string;
  reason: string;
}): ValidationResult<UpsertAvailabilityOverridePayload> {
  if (!ISO_DATE_PATTERN.test(input.date)) {
    return { ok: false, error: 'Select a valid target date.' };
  }
  const noteError = validateScheduleNote(input.reason);
  if (noteError) {
    return { ok: false, error: noteError };
  }
  if (!input.isClosed) {
    const timeError = validateTimeRange(
      input.startTime,
      input.endTime,
      'Custom end time',
    );
    if (timeError) {
      return { ok: false, error: timeError };
    }
  }

  const normalizedStart = normalizeTimeHHMM(input.startTime);
  const normalizedEnd = normalizeTimeHHMM(input.endTime);

  return {
    ok: true,
    data: {
      date: input.date,
      is_closed: input.isClosed,
      start_time: input.isClosed ? null : normalizedStart,
      end_time: input.isClosed ? null : normalizedEnd,
      reason: input.reason.trim() || null,
    },
  };
}

export function validateWeeklyRules(
  rules: AvailabilityRuleInput[],
): string | null {
  if (rules.length === 0) {
    return 'Add at least one weekday rule.';
  }
  for (const rule of rules) {
    if (rule.is_active) {
      const error = validateTimeRange(
        rule.start_time,
        rule.end_time,
        `${SCHEDULE_WEEKDAYS[rule.day_of_week]} end time`,
      );
      if (error) {
        return error;
      }
    }
  }
  return null;
}

export function prepareWeeklyRulesPayload(
  rules: AvailabilityRuleInput[],
): AvailabilityRuleInput[] {
  return rules.map((rule) => {
    const startTime = normalizeTimeHHMM(rule.start_time);
    const endTime = normalizeTimeHHMM(rule.end_time);
    const isRangeValid =
      isValidTimeHHMM(startTime) &&
      isValidTimeHHMM(endTime) &&
      endTime > startTime;

    if (!rule.is_active && !isRangeValid) {
      return {
        ...rule,
        start_time: DEFAULT_OPEN_TIME,
        end_time: DEFAULT_CLOSE_TIME,
      };
    }

    return {
      ...rule,
      start_time: startTime,
      end_time: endTime,
    };
  });
}
