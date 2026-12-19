import { motion } from 'motion/react';
import { useId } from 'react';
import { cn } from '../../../shared/lib/cn';
import type { AdminFilterPillsProps } from '../types/adminNav.types';
import { adminTabPillTransition } from '../utils/adminMotion';

export function AdminFilterPills<TValue extends string>({
  ariaLabel,
  options,
  activeValue,
  onChange,
  getCount,
}: AdminFilterPillsProps<TValue>) {
  const pillGroupId = useId();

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
              'relative inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs transition-colors active:translate-y-px focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer',
              active
                ? 'border-transparent font-semibold text-espresso'
                : 'border-border-warm/65 bg-cream font-medium text-taupe hover:border-border-warm hover:bg-sand/40 hover:text-espresso',
            )}
          >
            {active && (
              <motion.span
                layoutId={`admin-filter-pill-${pillGroupId}`}
                transition={adminTabPillTransition}
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-espresso/30 bg-sand/85"
              />
            )}
            <span className="relative z-10">{option.label}</span>
            <span
              className={cn(
                'relative z-10 rounded-full px-1.5 py-0.5 text-xs leading-none tabular-nums',
                active ? 'bg-cream text-espresso' : 'bg-sand/60 text-taupe',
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
