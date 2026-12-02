import { CalendarDays, Save } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckboxField } from '../../../components/ui/CheckboxField';
import { PortalButton } from '../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import type { AvailabilityRuleInput } from '../../../types/admin.types';
import {
  createDefaultWeeklyRules,
  weekdayNames,
} from '../data/adminNavigation';
import type { WeeklyHoursEditorProps } from '../types/adminFeature.types';
import { validateWeeklyRules } from '../utils/adminFormValidation';
import { AdminNotice } from './AdminNotice';

export function WeeklyHoursEditor({
  rules,
  isSaving,
  onSaveRules,
}: WeeklyHoursEditorProps) {
  const [draftRules, setDraftRules] = useState<AvailabilityRuleInput[]>(() =>
    rules.map((rule) => ({ ...rule })),
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const updateRule = (
    dayOfWeek: AvailabilityRuleInput['day_of_week'],
    patch: Partial<AvailabilityRuleInput>,
  ) => {
    setValidationError(null);
    setDraftRules((prev) =>
      prev.map((rule) =>
        rule.day_of_week === dayOfWeek ? { ...rule, ...patch } : rule,
      ),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (draftRules.length === 0) {
      return;
    }
    setValidationError(null);

    const error = validateWeeklyRules(draftRules);
    if (error) {
      setValidationError(error);
      return;
    }

    try {
      await onSaveRules(draftRules);
    } catch {
      return;
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm/75 bg-cream px-4 py-3 sm:px-5">
        <div>
          <h2 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
            Recurring weekly hours
          </h2>
          <p className="mt-0.5 text-xs text-taupe">
            Standard home-service booking windows in Asia/Manila (PHT).
          </p>
        </div>
        <PortalButton
          type="submit"
          variant="primary"
          size="sm"
          disabled={isSaving || draftRules.length === 0}
        >
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Save hours</span>
        </PortalButton>
      </div>

      {validationError && (
        <div className="border-b border-border-warm px-4 py-3 sm:px-5">
          <AdminNotice tone="error" message={validationError} />
        </div>
      )}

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
        <div className="divide-y divide-border-warm">
          {draftRules.map((rule) => (
            <div
              key={rule.day_of_week}
              className="flex flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div className="min-w-36 shrink-0">
                <CheckboxField
                  id={`weekday-${rule.day_of_week}`}
                  label={weekdayNames[rule.day_of_week]}
                  checked={rule.is_active}
                  onChange={(event) =>
                    updateRule(rule.day_of_week, {
                      is_active: event.target.checked,
                    })
                  }
                />
              </div>

              {rule.is_active ? (
                <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:flex sm:items-center tabular-nums">
                  <label
                    className="sr-only"
                    htmlFor={`start-${rule.day_of_week}`}
                  >
                    {weekdayNames[rule.day_of_week]} start time
                  </label>
                  <input
                    id={`start-${rule.day_of_week}`}
                    type="time"
                    value={rule.start_time}
                    onChange={(event) =>
                      updateRule(rule.day_of_week, {
                        start_time: event.target.value,
                      })
                    }
                    className="h-10 min-w-0 rounded-md border border-border-warm bg-cream px-2.5 text-sm text-espresso active:border-rosewood focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55"
                  />
                  <span className="text-xs font-medium text-taupe">to</span>
                  <label className="sr-only" htmlFor={`end-${rule.day_of_week}`}>
                    {weekdayNames[rule.day_of_week]} end time
                  </label>
                  <input
                    id={`end-${rule.day_of_week}`}
                    type="time"
                    value={rule.end_time}
                    onChange={(event) =>
                      updateRule(rule.day_of_week, {
                        end_time: event.target.value,
                      })
                    }
                    className="h-10 min-w-0 rounded-md border border-border-warm bg-cream px-2.5 text-sm text-espresso active:border-rosewood focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55"
                  />
                  <span className="hidden text-xs text-taupe sm:inline">PHT</span>
                </div>
              ) : (
                <span className="text-xs font-medium text-taupe">
                  Rest day, closed
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </form>
  );
}
