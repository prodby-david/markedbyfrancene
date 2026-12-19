import { CalendarX2, RotateCcw, Save } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Badge } from '../../../../shared/ui/Badge';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalInputField } from '../../../../shared/ui/PortalInputField';
import { TextField } from '../../../../shared/ui/TextField';
import {
  DAY_STATUS_META,
  SCHEDULE_NOTE_MAX_LENGTH,
} from '../../constants/scheduleConstants';
import type {
  ScheduleDayEditMode,
  ScheduleDayEditorProps,
} from '../../types/schedule.types';
import { AdminNotice } from '../../ui/AdminNotice';
import { getScheduleDayEditorMeta } from '../../utils/scheduleCalendarGrid';
import { validateDateScheduleForm } from '../../utils/scheduleValidation';
import { ScheduleRadioOption } from './ScheduleRadioOption';

export function ScheduleDayEditor({
  day,
  isSaving,
  onCancel,
  onSaveDateSchedule,
  onResetToWeekly,
}: ScheduleDayEditorProps) {
  const {
    initialMode,
    initialStart,
    initialEnd,
    sourceDescription,
    weeklyFallbackLabel,
  } = getScheduleDayEditorMeta(day);

  const [mode, setMode] = useState<ScheduleDayEditMode>(initialMode);
  const [startTime, setStartTime] = useState(initialStart);
  const [endTime, setEndTime] = useState(initialEnd);
  const [reason, setReason] = useState(day.override?.reason ?? '');
  const [formError, setFormError] = useState<string | null>(null);

  const statusMeta = DAY_STATUS_META[day.effectiveKind];
  const hasCustomDateSchedule = day.override !== null;
  const radioGroupName = `day-mode-${day.isoDate}`;

  const selectMode = (nextMode: ScheduleDayEditMode) => {
    setFormError(null);
    setMode(nextMode);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) {
      return;
    }
    setFormError(null);

    if (mode === 'reset') {
      if (!day.override) {
        return;
      }
      try {
        await onResetToWeekly(day.override.id);
      } catch {
        return;
      }
      return;
    }

    const validated = validateDateScheduleForm({
      date: day.isoDate,
      isClosed: mode === 'closed',
      startTime,
      endTime,
      reason,
    });

    if (!validated.ok) {
      setFormError(validated.error);
      return;
    }

    try {
      await onSaveDateSchedule(validated.data);
    } catch {
      return;
    }
  };

  if (day.isPast) {
    return null;
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border-warm/65 bg-sand/30 px-3.5 py-2.5">
        <p className="min-w-0 text-xs leading-[1.45] text-espresso tabular-nums">
          {sourceDescription}
        </p>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {day.isToday && <Badge variant="espresso">Today</Badge>}
          <Badge variant={statusMeta.badgeVariant}>
            {statusMeta.shortLabel}
          </Badge>
        </div>
      </div>

      {formError && <AdminNotice tone="error" message={formError} />}

      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold tracking-wide text-espresso">
          Availability for this date
        </legend>

        <ScheduleRadioOption
          name={radioGroupName}
          value="custom_hours"
          label="Open with custom hours"
          description="Set specific booking hours for this date"
          checked={mode === 'custom_hours'}
          disabled={isSaving}
          onSelect={() => selectMode('custom_hours')}
        />

        <ScheduleRadioOption
          name={radioGroupName}
          value="closed"
          label="Closed"
          description="Block all client bookings for the full day"
          checked={mode === 'closed'}
          disabled={isSaving}
          tone="accent"
          onSelect={() => selectMode('closed')}
        />

        {hasCustomDateSchedule && (
          <ScheduleRadioOption
            name={radioGroupName}
            value="reset"
            label="Reset to weekly hours"
            description={weeklyFallbackLabel}
            checked={mode === 'reset'}
            disabled={isSaving}
            onSelect={() => selectMode('reset')}
          />
        )}
      </fieldset>

      {mode === 'custom_hours' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <PortalInputField
            id="day-editor-start"
            label="Start time"
            type="time"
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
            disabled={isSaving}
            required
          />
          <PortalInputField
            id="day-editor-end"
            label="End time"
            type="time"
            value={endTime}
            onChange={(event) => setEndTime(event.target.value)}
            disabled={isSaving}
            required
          />
        </div>
      )}

      {mode !== 'reset' && (
        <TextField
          id="day-editor-note"
          label="Artist note"
          value={reason}
          maxLength={SCHEDULE_NOTE_MAX_LENGTH}
          onChange={(event) => setReason(event.target.value)}
          disabled={isSaving}
          placeholder="Out-of-town bridal entourage"
          hint={
            reason.length >= 200
              ? `${reason.length}/${SCHEDULE_NOTE_MAX_LENGTH} characters`
              : 'Optional note for your reference'
          }
        />
      )}

      <div className="flex flex-wrap-reverse items-center justify-end gap-2 border-t border-border-warm/55 pt-4">
        <PortalButton
          variant="quiet"
          size="md"
          disabled={isSaving}
          onClick={onCancel}
        >
          Cancel
        </PortalButton>

        {mode === 'reset' ? (
          <PortalButton
            type="submit"
            variant="danger"
            size="md"
            disabled={isSaving}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset to weekly hours</span>
          </PortalButton>
        ) : mode === 'closed' ? (
          <PortalButton
            type="submit"
            variant="accent"
            size="md"
            disabled={isSaving}
          >
            <CalendarX2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {hasCustomDateSchedule ? 'Update closed date' : 'Mark closed'}
            </span>
          </PortalButton>
        ) : (
          <PortalButton
            type="submit"
            variant="primary"
            size="md"
            disabled={isSaving}
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>
              {hasCustomDateSchedule ? 'Update hours' : 'Save hours'}
            </span>
          </PortalButton>
        )}
      </div>
    </form>
  );
}
