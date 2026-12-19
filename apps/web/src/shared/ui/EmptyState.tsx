import { cn } from '../lib/cn';
import type { EmptyStateProps } from '../types/ui.types';
import { Button } from './Button';

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  tone = 'light',
  compact = false,
}: EmptyStateProps) {
  const isDark = tone === 'dark';

  return (
    <div
      className={cn(
        'rounded-md border text-center',
        isDark
          ? 'border-cream/20 bg-cream/5'
          : 'border-border-warm bg-sand/50',
        compact ? 'px-5 py-7' : 'px-6 py-12',
      )}
    >
      <h3
        className={cn(
          'font-display font-medium',
          isDark ? 'text-cream' : 'text-espresso',
          compact ? 'text-xl' : 'text-2xl',
        )}
      >
        {title}
      </h3>
      <p
        className={cn(
          'mx-auto mt-2 max-w-md text-sm font-normal leading-[1.45]',
          isDark ? 'text-cream/90' : 'text-taupe',
        )}
      >
        {description}
      </p>
      {actionLabel && onAction && (
        <div className={compact ? 'mt-4' : 'mt-6'}>
          <Button
            variant={isDark ? 'outlineLight' : 'secondary'}
            size={compact ? 'sm' : 'md'}
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
