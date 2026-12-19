import { CalendarDays, Clock } from 'lucide-react';
import { cn } from '../../../shared/lib/cn';
import { formatManilaStartTime } from '../../../shared/lib/datetime';
import type { AvailabilitySlot } from '../../../shared/types/catalog.types';
import { PortalEmptyState } from '../../../shared/ui/PortalEmptyState';
import { Skeleton } from '../../../shared/ui/Skeleton';

interface PortalSlotPickerPanelProps {
  selectedDate: string | null;
  selectedSlotUtc: string | null;
  slots: AvailabilitySlot[];
  slotsLoading: boolean;
  slotsError: boolean;
  disabled?: boolean;
  compact?: boolean;
  emptyDateTitle?: string;
  emptyDateDescription?: string;
  emptySlotsDescription?: string;
  retryLabel?: string;
  onSelectSlot: (slotUtc: string) => void;
  onRetrySlots: () => void;
}

export function PortalSlotPickerPanel({
  selectedDate,
  selectedSlotUtc,
  slots,
  slotsLoading,
  slotsError,
  disabled = false,
  compact = false,
  emptyDateTitle = 'Select a calendar date',
  emptyDateDescription = 'Choose any upcoming date on the calendar to inspect open time slots.',
  emptySlotsDescription = 'Pick another calendar date or adjust your add-ons.',
  retryLabel = 'Reload open times',
  onSelectSlot,
  onRetrySlots,
}: PortalSlotPickerPanelProps) {
  if (!selectedDate) {
    return (
      <PortalEmptyState
        compact
        framed={false}
        icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
        title={emptyDateTitle}
        description={emptyDateDescription}
      />
    );
  }

  if (slotsError) {
    return (
      <PortalEmptyState
        compact
        framed={false}
        icon={<Clock className="h-4 w-4" aria-hidden="true" />}
        title="Unable to load open slots"
        description="Could not fetch open times for this date right now."
        actionLabel={retryLabel}
        onAction={onRetrySlots}
      />
    );
  }

  const gridClass = compact
    ? 'grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-2'
    : 'grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-2';

  if (slotsLoading) {
    return (
      <div className={gridClass}>
        {Array.from({ length: 6 }, (_, idx) => (
          <Skeleton
            key={idx}
            className={compact ? 'h-9 w-full' : 'h-10 w-full'}
          />
        ))}
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <PortalEmptyState
        compact
        framed={false}
        icon={<Clock className="h-4 w-4" aria-hidden="true" />}
        title="No open slots on this date"
        description={emptySlotsDescription}
      />
    );
  }

  return (
    <div className={gridClass}>
      {slots.map((slot) => {
        const isSelected = selectedSlotUtc === slot.start_at_utc;
        return (
          <button
            key={slot.start_at_utc}
            type="button"
            disabled={disabled}
            aria-pressed={isSelected}
            onClick={() => onSelectSlot(slot.start_at_utc)}
            className={cn(
              'cursor-pointer rounded-md border font-medium tabular-nums transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55',
              compact ? 'h-9 px-2 text-xs' : 'min-h-10 px-3 py-2 text-sm',
              isSelected
                ? 'border-espresso bg-espresso text-cream'
                : 'border-border-warm bg-cream text-espresso hover:border-rosewood hover:bg-blush-100/50',
            )}
          >
            {formatManilaStartTime(slot.start_at_utc)}
          </button>
        );
      })}
    </div>
  );
}
