import { CalendarDays, Plus, Save } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { AvailabilityRuleInput } from '../../../../shared/types/admin.types';
import { CheckboxField } from '../../../../shared/ui/CheckboxField';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import { PortalInputField } from '../../../../shared/ui/PortalInputField';
import {
  createDefaultWeeklyRules,
  SCHEDULE_WEEKDAYS,
} from '../../constants/scheduleConstants';
import type { WeeklyHoursEditorProps } from '../../types/schedule.types';
import { AdminNotice } from '../../ui/AdminNotice';
import {
  prepareWeeklyRulesPayload,
  validateWeeklyRules,
} from '../../utils/scheduleValidation';

export function WeeklyHoursEditor({
  rules,
  isSaving,
  onCancel,
  onSaveRules,
}: WeeklyHoursEditorProps) {
  const [draftRules, setDraftRules] = useState<AvailabilityRuleInput[]>(() =>
    rules.map((rule) => ({ ...rule })),
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const updateRuleAt = (
    index: number,
    patch: Partial<AvailabilityRuleInput>,
  ) => {
    setValidationError(null);
    setDraftRules((prev) =>
      prev.map((rule, idx) => (idx === index ? { ...rule, ...patch } : rule)),
    );
  };

  const missingWeekdays = ([0, 1, 2, 3, 4, 5, 6] as const).filter(
    (day) => !draftRules.some((rule) => rule.day_of_week === day),
  );

  const handleAddMissingWeekday = (
    dayOfWeek: AvailabilityRuleInput['day_of_week'],
  ) => {
    setValidationError(null);
    setDraftRules((prev) =>
      [
        ...prev,
        {
          day_of_week: dayOfWeek,
          is_active: true,
          start_time: '08:00',
          end_time: '18:00',
        },
      ].sort((a, b) => a.day_of_week - b.day_of_week),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving || draftRules.length === 0) {
      return;
    }
    setValidationError(null);

    const error = validateWeeklyRules(draftRules);
    if (error) {
      setValidationError(error);
      return;
    }

    try {
      await onSaveRules(prepareWeeklyRulesPayload(draftRules));
    } catch {
      return;
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {validationError && <AdminNotice tone="error" message={validationError} />}

      {draftRules.length === 0 ? (
        <PortalEmptyState
          compact
          framed={false}
          icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
          title="No weekly schedule yet"
          description="Turn on the days you work and set your opening and closing hours so clients only book when you're free."
          actionLabel="Start with a 7-day schedule"
          onAction={() => {
            setValidationError(null);
            setDraftRules(createDefaultWeeklyRules());
          }}
        />
      ) : (
        <>
          <div className="divide-y divide-border-warm/55 rounded-md border border-border-warm/65">
            {draftRules.map((rule, index) => {
              const rowKey = rule.id ?? `${rule.day_of_week}-${index}`;
              return (
                <div key={rowKey} className="space-y-2 px-3.5 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <CheckboxField
                      id={`weekday-${rowKey}`}
                      label={SCHEDULE_WEEKDAYS[rule.day_of_week]}
                      checked={rule.is_active}
                      disabled={isSaving}
                      className="min-h-8"
                      onChange={(event) =>
                        updateRuleAt(index, {
                          is_active: event.target.checked,
                        })
                      }
                    />
                    {!rule.is_active && (
                      <span className="text-xs font-medium text-taupe">
                        Rest day
                      </span>
                    )}
                  </div>

                  {rule.is_active && (
                    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 pl-6.5 tabular-nums">
                      <PortalInputField
                        id={`start-${rowKey}`}
                        label={`${SCHEDULE_WEEKDAYS[rule.day_of_week]} start time`}
                        hideLabel
                        type="time"
                        value={rule.start_time}
                        disabled={isSaving}
                        onChange={(event) =>
                          updateRuleAt(index, {
                            start_time: event.target.value,
                          })
                        }
                      />
                      <span className="text-xs font-medium text-taupe">to</span>
                      <PortalInputField
                        id={`end-${rowKey}`}
                        label={`${SCHEDULE_WEEKDAYS[rule.day_of_week]} end time`}
                        hideLabel
                        type="time"
                        value={rule.end_time}
                        disabled={isSaving}
                        onChange={(event) =>
                          updateRuleAt(index, {
                            end_time: event.target.value,
                          })
                        }
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {missingWeekdays.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-taupe">Add missing day:</span>
              {missingWeekdays.map((day) => (
                <PortalButton
                  key={day}
                  variant="secondary"
                  size="sm"
                  disabled={isSaving}
                  onClick={() => handleAddMissingWeekday(day)}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{SCHEDULE_WEEKDAYS[day]}</span>
                </PortalButton>
              ))}
            </div>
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

            <PortalButton
              type="submit"
              variant="primary"
              size="md"
              disabled={isSaving}
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save weekly hours</span>
            </PortalButton>
          </div>
        </>
      )}
    </form>
  );
}
