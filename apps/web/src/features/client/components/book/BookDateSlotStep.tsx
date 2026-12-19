import { Clock } from 'lucide-react';
import { formatManilaShortDay } from '../../../../shared/lib/datetime';
import type { BookDateSlotStepProps } from '../../types/clientFeature.types';
import { PortalCalendarGrid } from '../../ui/PortalCalendarGrid';
import { PortalSlotPickerPanel } from '../../ui/PortalSlotPickerPanel';

export function BookDateSlotStep({
  monthLabel,
  cells,
  selectedDate,
  selectedSlotUtc,
  calendarLoading,
  calendarError,
  slots,
  slotsLoading,
  slotsError,
  onPrevMonth,
  onNextMonth,
  onSelectDate,
  onSelectSlot,
  onRetryCalendar,
  onRetrySlots,
}: BookDateSlotStepProps) {
  return (
    <section
      aria-label="Pick session date and time"
      className="grid grid-cols-1 divide-y divide-border-warm overflow-hidden rounded-lg border border-border-warm bg-cream xl:grid-cols-12 xl:divide-x xl:divide-y-0"
    >
      <div className="min-w-0 p-4 sm:p-5 xl:col-span-6">
        <PortalCalendarGrid
          monthLabel={monthLabel}
          cells={cells}
          selectedDate={selectedDate}
          isLoading={calendarLoading}
          isError={calendarError}
          onPrevMonth={onPrevMonth}
          onNextMonth={onNextMonth}
          onSelectDate={onSelectDate}
          onRetry={onRetryCalendar}
        />
      </div>

      <div className="min-w-0 p-4 sm:p-5 xl:col-span-6">
        <div className="flex flex-wrap items-center gap-2 border-b border-border-warm pb-3">
          <Clock
            className="h-4 w-4 shrink-0 text-rosewood"
            aria-hidden="true"
          />
          <h2 className="min-w-0 break-words font-sans text-sm font-semibold text-espresso tabular-nums">
            {selectedDate
              ? `Open times on ${formatManilaShortDay(selectedDate)}`
              : 'Open times'}
          </h2>
        </div>

        <div className="mt-4">
          <PortalSlotPickerPanel
            selectedDate={selectedDate}
            selectedSlotUtc={selectedSlotUtc}
            slots={slots}
            slotsLoading={slotsLoading}
            slotsError={slotsError}
            onSelectSlot={onSelectSlot}
            onRetrySlots={onRetrySlots}
          />
        </div>
      </div>
    </section>
  );
}
