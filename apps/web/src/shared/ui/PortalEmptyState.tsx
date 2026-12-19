import { cn } from '../lib/cn';
import type { PortalEmptyStateProps } from '../types/ui.types';
import { PortalButton, PortalButtonLink } from './PortalButton';

export function PortalEmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  actionTo,
  compact = false,
  framed = true,
}: PortalEmptyStateProps) {
  return (
    <div
      className={cn(
        'text-center',
        framed && 'rounded-lg border border-border-warm/85 bg-cream',
        compact ? 'px-4 py-7 sm:px-5' : 'px-6 py-12',
      )}
    >
      {icon && (
        <div className="mx-auto mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-sand/65 text-taupe">
          {icon}
        </div>
      )}
      <h3
        className={cn(
          'font-sans font-semibold text-espresso',
          compact ? 'text-sm' : 'text-base',
        )}
      >
        {title}
      </h3>
      <p className="mx-auto mt-1 max-w-md text-xs font-normal leading-[1.45] text-taupe">
        {description}
      </p>
      {actionLabel && (onAction || actionTo) && (
        <div className={compact ? 'mt-3.5' : 'mt-5'}>
          {onAction ? (
            <PortalButton variant="secondary" size="sm" onClick={onAction}>
              {actionLabel}
            </PortalButton>
          ) : actionTo ? (
            <PortalButtonLink to={actionTo} variant="secondary" size="sm">
              {actionLabel}
            </PortalButtonLink>
          ) : null}
        </div>
      )}
    </div>
  );
}
