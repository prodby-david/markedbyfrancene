import { CALENDAR_NUMBER_PALETTE } from '../constants/calendarPalette';
import { cn } from '../lib/cn';
import type { CalendarColorLegendProps } from '../types/ui.types';

export function CalendarColorLegend({
  items,
  ariaLabel = 'Calendar color legend',
  compact = false,
  className,
}: CalendarColorLegendProps) {
  return (
    <div
      role="list"
      aria-label={ariaLabel}
      className={cn(
        'flex flex-wrap items-center text-taupe',
        compact ? 'gap-x-3 gap-y-1 text-[11px]' : 'gap-x-4 gap-y-1.5 text-xs',
        className,
      )}
    >
      {items.map((item) => {
        const toneStyle = CALENDAR_NUMBER_PALETTE[item.tone];
        return (
          <span
            key={item.key}
            role="listitem"
            className="inline-flex items-center gap-1.5"
          >
            <span
              aria-hidden="true"
              className={cn(
                'inline-flex items-center justify-center rounded border leading-none tabular-nums',
                compact
                  ? 'min-w-5 px-1 py-0.5 text-[11px]'
                  : 'min-w-6 px-1 py-0.5 text-xs',
                toneStyle.sampleChipClassName,
                toneStyle.numberClassName,
              )}
            >
              {item.sampleDayNumber}
            </span>
            <span>{item.label}</span>
          </span>
        );
      })}
    </div>
  );
}
