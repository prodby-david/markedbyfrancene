import { AlertTriangle, CalendarDays, Plus, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { CheckboxField } from '../../../components/ui/CheckboxField';
import { PortalButton } from '../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { TextField } from '../../../components/ui/TextField';
import {
  formatManilaDateTime,
  formatManilaShortDay,
} from '../../../lib/datetime';
import type { DateOverridesManagerProps } from '../types/adminFeature.types';
import { validateDateOverrideForm } from '../utils/adminFormValidation';
import { adminAccordionVariants } from '../utils/adminMotion';
import { AdminNotice } from './AdminNotice';
import { BookingStatusBadge } from './BookingStatusBadge';

export function DateOverridesManager({
  overrides,
  conflicts,
  isSaving,
  onDismissConflicts,
  onSaveOverride,
  onDeleteOverride,
}: DateOverridesManagerProps) {
  const [date, setDate] = useState('');
  const [isClosed, setIsClosed] = useState(true);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('16:00');
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const validated = validateDateOverrideForm({
      date,
      isClosed,
      startTime,
      endTime,
      reason,
    });

    if (!validated.ok) {
      setFormError(validated.error);
      return;
    }

    try {
      await onSaveOverride(validated.data);
      setDate('');
      setReason('');
    } catch {
      return;
    }
  };

  return (
    <div className="space-y-5">
      <AnimatePresence initial={false}>
        {conflicts.length > 0 && (
          <motion.section
            key="schedule-conflicts"
            role="alert"
            initial="collapsed"
            animate="expanded"
            exit="collapsed"
            variants={adminAccordionVariants}
            className="overflow-hidden"
          >
            <div className="rounded-lg border border-rosewood bg-blush-100/75 p-4 text-espresso sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-5 w-5 shrink-0 text-rosewood"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-sans text-sm font-semibold text-rosewood">
                      Existing bookings protected ({conflicts.length})
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-espresso">
                      Schedule updates never silently cancel existing
                      reservations. Contact these clients directly or update
                      their bookings explicitly from Bookings:
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onDismissConflicts}
                  aria-label="Dismiss schedule conflict notice"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-rosewood transition-colors hover:bg-blush-400/20 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ul className="mt-3 divide-y divide-rosewood/20 border-t border-rosewood/20 text-xs">
                {conflicts.map((booking) => (
                  <li
                    key={booking.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-semibold text-espresso tabular-nums">
                        {booking.reference_code}
                      </span>{' '}
                      <span className="text-espresso">
                        {booking.client_name}
                      </span>{' '}
                      <span className="text-taupe">
                        ({booking.service_name_snapshot})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="text-taupe">
                        {formatManilaDateTime(booking.start_at)}
                      </span>
                      <BookingStatusBadge status={booking.status} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream"
      >
        <div className="border-b border-border-warm/75 bg-cream px-4 py-3 sm:px-5">
          <h2 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
            Add blackout date or custom hours
          </h2>
          <p className="mt-0.5 text-xs text-taupe">
            Overrides replace weekday hours for a specific Asia/Manila date.
          </p>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {formError && <AdminNotice tone="error" message={formError} />}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              id="override-date"
              label="Target date (PHT)"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
            <TextField
              id="override-reason"
              label="Reason or artist note"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Out-of-town bridal entourage"
            />
          </div>

          <CheckboxField
            id="override-is-closed"
            label="Mark entire date closed (full-day blackout)"
            checked={isClosed}
            onChange={(event) => setIsClosed(event.target.checked)}
          />

          <AnimatePresence initial={false}>
            {!isClosed && (
              <motion.div
                key="custom-hours"
                initial="collapsed"
                animate="expanded"
                exit="collapsed"
                variants={adminAccordionVariants}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                  <TextField
                    id="override-start"
                    label="Custom start time (PHT)"
                    type="time"
                    value={startTime}
                    onChange={(event) => setStartTime(event.target.value)}
                    required
                  />
                  <TextField
                    id="override-end"
                    label="Custom end time (PHT)"
                    type="time"
                    value={endTime}
                    onChange={(event) => setEndTime(event.target.value)}
                    required
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <PortalButton
              type="submit"
              variant="accent"
              size="md"
              disabled={isSaving}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Save date override</span>
            </PortalButton>
          </div>
        </div>
      </form>

      <section
        aria-label="Configured date overrides"
        className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream"
      >
        <div className="border-b border-border-warm/75 bg-cream px-4 py-3 sm:px-5">
          <h2 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso tabular-nums">
            Configured date overrides ({overrides.length})
          </h2>
        </div>

        {overrides.length === 0 ? (
          <PortalEmptyState
            compact
            framed={false}
            icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
            title="No blocked dates yet"
            description="Taking a day off or working shorter hours for a special event? Add a date above to block it out."
          />
        ) : (
          <ul className="divide-y divide-border-warm">
            {overrides.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-espresso tabular-nums">
                      {formatManilaShortDay(item.date)} ({item.date})
                    </span>
                    <Badge
                      variant={item.is_closed ? 'blush' : 'champagne'}
                      className="tabular-nums"
                    >
                      {item.is_closed
                        ? 'Closed blackout'
                        : `${item.start_time} to ${item.end_time} PHT`}
                    </Badge>
                  </div>
                  {item.reason && (
                    <p className="mt-1 text-xs text-taupe">{item.reason}</p>
                  )}
                </div>
                <PortalButton
                  variant="danger"
                  size="sm"
                  disabled={isSaving}
                  onClick={() => {
                    void onDeleteOverride(item.id).catch(() => undefined);
                  }}
                  aria-label={`Remove override for ${item.date}`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </PortalButton>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
