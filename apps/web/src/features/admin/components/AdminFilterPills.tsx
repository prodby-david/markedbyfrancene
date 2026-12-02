import { cn } from '../../../lib/cn';
import type { AdminFilterPillsProps } from '../types/adminFeature.types';

export function AdminFilterPills<TValue extends string>({
  ariaLabel,
  options,
  activeValue,
  onChange,
  getCount,
}: AdminFilterPillsProps<TValue>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
    >
      {options.map((option) => {
        const active = activeValue === option.value;
        const count = getCount(option.value);
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood cursor-pointer',
              active
                ? 'border-espresso bg-espresso text-cream'
                : 'border-border-warm/85 bg-cream text-espresso hover:border-espresso/35 hover:bg-sand/50',
            )}
          >
            <span>{option.label}</span>
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 text-xs tabular-nums',
                active ? 'bg-cream/20 text-cream' : 'bg-sand text-taupe',
              )}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
