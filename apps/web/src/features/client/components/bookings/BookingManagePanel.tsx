import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PortalButton } from '../../../../components/ui/PortalButton';
import { portalIconButtonClassName } from '../../../../components/ui/portalControlStyles';
import { Skeleton } from '../../../../components/ui/Skeleton';
import { TextareaField } from '../../../../components/ui/TextareaField';
import { cn } from '../../../../lib/cn';
import {
  formatManilaShortDay,
  formatManilaStartTime,
  SHORT_WEEKDAYS,
} from '../../../../lib/datetime';
import { useBookingManagePanel } from '../../hooks/useBookingManagePanel';
import type { BookingManagePanelProps } from '../../types/clientFeature.types';

export function BookingManagePanel({
  booking,
  isMutating,
  onReschedule,
  onCancel,
}: BookingManagePanelProps) {
  const {
    panelMode,
    cancelReason,
    setCancelReason,
    selectedSlotUtc,
    setSelectedSlotUtc,
    validationError,
    eligibility,
    calendar,
    slots,
    slotsLoading,
    slotsError,
    setMode,
    toggleMode,
    selectDate,
    refetchSlots,
    confirmReschedule,
    confirmCancel,
  } = useBookingManagePanel({ booking, onReschedule, onCancel });

  return (
    <div className="space-y-4 py-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-sans text-sm font-semibold text-espresso">
          Reschedule and cancellation
        </h3>
        <span className="text-xs text-taupe tabular-nums">
          Reschedules used: {booking.reschedule_count} of{' '}
          {booking.max_reschedules ?? 2}
        </span>
      </div>

      {eligibility.reason && (
        <p className="rounded-md bg-sand/50 px-3.5 py-2.5 text-xs text-taupe">
          {eligibility.reason}
        </p>
      )}

      {(eligibility.canReschedule || eligibility.canCancel) && (
        <div className="flex flex-wrap gap-2">
          {eligibility.canReschedule && (
            <PortalButton
              variant={panelMode === 'reschedule' ? 'primary' : 'secondary'}
              size="sm"
              disabled={isMutating}
              onClick={() => toggleMode('reschedule')}
            >
              Reschedule date or time
            </PortalButton>
          )}
          {eligibility.canCancel && (
            <PortalButton
              variant="danger"
              size="sm"
              disabled={isMutating}
              onClick={() => toggleMode('cancel')}
            >
              Cancel booking
            </PortalButton>
          )}
        </div>
      )}

      {panelMode === 'reschedule' && (
        <div className="space-y-4 rounded-md bg-sand/45 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-espresso tabular-nums">
              {calendar.monthLabel}
            </span>
            <div className="inline-flex gap-1.5">
              <button
                type="button"
                disabled={isMutating}
                onClick={calendar.goPreviousMonth}
                aria-label="Previous month"
                className={portalIconButtonClassName}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={isMutating}
                onClick={calendar.goNextMonth}
                aria-label="Next month"
                className={portalIconButtonClassName}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-taupe">
            {SHORT_WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
            {calendar.cells.map((cell) => {
              const selected = cell.isoDate === calendar.selectedIsoDate;
              const interactive = cell.isCurrentMonth && cell.isSelectable;
              return (
                <button
                  key={cell.isoDate}
                  type="button"
                  disabled={!interactive || isMutating}
                  aria-pressed={selected}
                  onClick={() => selectDate(cell.isoDate)}
                  className={cn(
                    'h-9 rounded-md text-xs tabular-nums transition-colors active:translate-y-px disabled:cursor-not-allowed disabled:opacity-45',
                    !cell.isCurrentMonth && 'text-taupe/40',
                    cell.isCurrentMonth &&
                      !cell.isSelectable &&
                      'bg-sand/70 text-taupe line-through',
                    interactive &&
                      !selected &&
                      'bg-cream text-espresso hover:bg-blush-100 cursor-pointer',
                    selected && 'bg-rosewood font-semibold text-cream',
                  )}
                >
                  {cell.dayNumber}
                </button>
              );
            })}
          </div>

          {calendar.selectedIsoDate && (
            <div className="space-y-2 pt-2">
              <p className="text-xs font-semibold text-espresso">
                Open slots on {formatManilaShortDay(calendar.selectedIsoDate)}
              </p>
              {slotsError ? (
                <PortalButton
                  variant="secondary"
                  size="sm"
                  onClick={refetchSlots}
                >
                  Retry loading open slots
                </PortalButton>
              ) : slotsLoading ? (
                <div className="grid grid-cols-2 gap-2">
                  <Skeleton className="h-9 w-full" />
                  <Skeleton className="h-9 w-full" />
                </div>
              ) : slots.length === 0 ? (
                <p className="text-xs text-taupe">
                  No open slots on this date. Select another day.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {slots.map((slot) => {
                    const active = selectedSlotUtc === slot.start_at_utc;
                    return (
                      <button
                        key={slot.start_at_utc}
                        type="button"
                        disabled={isMutating}
                        aria-pressed={active}
                        onClick={() => setSelectedSlotUtc(slot.start_at_utc)}
                        className={cn(
                          'h-9 rounded-md border px-2 text-xs font-medium tabular-nums transition-colors active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer',
                          active
                            ? 'border-espresso bg-espresso text-cream'
                            : 'border-border-warm bg-cream text-espresso hover:border-rosewood',
                        )}
                      >
                        {formatManilaStartTime(slot.start_at_utc)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {validationError && (
            <p role="alert" className="text-xs font-medium text-rosewood">
              {validationError}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <PortalButton
              variant="primary"
              size="sm"
              disabled={isMutating || !selectedSlotUtc}
              onClick={() => {
                void confirmReschedule();
              }}
            >
              Confirm reschedule
            </PortalButton>
            <PortalButton
              variant="quiet"
              size="sm"
              onClick={() => setMode('idle')}
            >
              Close
            </PortalButton>
          </div>
        </div>
      )}

      {panelMode === 'cancel' && (
        <div className="space-y-3 rounded-md bg-blush-100/55 p-4">
          <TextareaField
            id={`cancel-reason-${booking.id}`}
            label="Cancellation reason (optional)"
            rows={2}
            value={cancelReason}
            disabled={isMutating}
            onChange={(event) => setCancelReason(event.target.value)}
            placeholder="Share why you need to cancel this session"
          />
          <div className="flex flex-wrap gap-2">
            <PortalButton
              variant="danger"
              size="sm"
              disabled={isMutating}
              onClick={() => {
                void confirmCancel();
              }}
            >
              Confirm cancellation
            </PortalButton>
            <PortalButton
              variant="quiet"
              size="sm"
              onClick={() => setMode('idle')}
            >
              Keep booking
            </PortalButton>
          </div>
        </div>
      )}
    </div>
  );
}
