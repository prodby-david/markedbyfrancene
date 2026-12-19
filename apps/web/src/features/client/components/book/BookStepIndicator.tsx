import { cn } from '../../../../shared/lib/cn';
import { clientBookingSteps } from '../../constants/clientNavigation';
import type { BookStepIndicatorProps } from '../../types/clientBookWizard.types';

export function BookStepIndicator({
  stepIndex,
  lockedStepIndex = false,
  onSelectStep,
}: BookStepIndicatorProps) {
  return (
    <nav
      aria-label="Booking builder steps"
      className="overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <ol className="grid grid-cols-2 divide-y divide-border-warm sm:grid-cols-5 sm:divide-x sm:divide-y-0">
        {clientBookingSteps.map((step, idx) => {
          const active = idx === stepIndex;
          const completed = idx < stepIndex;
          const clickable = !lockedStepIndex && idx <= stepIndex;
          return (
            <li
              key={step.key}
              className="min-w-0 max-sm:odd:border-r max-sm:odd:border-border-warm"
            >
              <button
                type="button"
                disabled={!clickable}
                aria-current={active ? 'step' : undefined}
                onClick={() => onSelectStep(idx)}
                className={cn(
                  'flex w-full min-w-0 items-center gap-2.5 px-3.5 py-3 text-left text-xs font-medium transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rosewood disabled:cursor-not-allowed sm:px-4',
                  active && 'bg-sand/70 font-semibold text-espresso',
                  completed &&
                    !lockedStepIndex &&
                    'cursor-pointer bg-cream text-espresso hover:bg-sand/40',
                  (!active && (!completed || lockedStepIndex)) &&
                    'bg-cream text-taupe',
                )}
              >
                <span
                  className={cn(
                    'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums',
                    active
                      ? 'bg-espresso text-cream'
                      : completed
                        ? 'bg-rosewood text-cream'
                        : 'bg-sand text-taupe',
                  )}
                >
                  {idx + 1}
                </span>
                <span className="truncate">{step.shortLabel}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
