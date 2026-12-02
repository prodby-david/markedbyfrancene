import { cn } from '../../../lib/cn';
import type { AdminStatStripProps } from '../types/adminFeature.types';

export function AdminStatStrip({ ariaLabel, items }: AdminStatStripProps) {
  return (
    <section
      aria-label={ariaLabel}
      className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream"
    >
      <dl className="grid grid-cols-2 lg:grid-cols-4">
        {items.map((item, index) => (
          <div
            key={item.label}
            className={cn(
              'min-w-0 px-4 py-4 sm:px-5',
              item.accent && 'bg-blush-100/55',
              index < 2 && 'border-b border-border-warm/75 lg:border-b-0',
              index % 2 === 0 && 'border-r border-border-warm/75 lg:border-r-0',
              index < items.length - 1 && 'lg:border-r lg:border-border-warm/75',
            )}
          >
            <dt className="flex items-center gap-1.5 truncate text-xs font-medium text-taupe">
              {item.accent && (
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-rosewood"
                />
              )}
              <span className={cn('truncate', item.accent && 'text-rosewood')}>
                {item.label}
              </span>
            </dt>
            <dd
              className={cn(
                'mt-1.5 font-sans text-2xl font-semibold leading-[1.1] tracking-[-0.03em] tabular-nums sm:text-[1.75rem]',
                item.accent ? 'text-rosewood' : 'text-espresso',
              )}
            >
              {item.value}
            </dd>
            {item.hint && (
              <p
                className={cn(
                  'mt-1 truncate text-xs leading-[1.4] tabular-nums',
                  item.accent ? 'text-rosewood/85' : 'text-taupe',
                )}
              >
                {item.hint}
              </p>
            )}
          </div>
        ))}
      </dl>
    </section>
  );
}
