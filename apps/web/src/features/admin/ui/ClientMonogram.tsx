import { cn } from '../../../shared/lib/cn';
import type { ClientMonogramProps } from '../types/adminNav.types';
import { extractInitials } from '../utils/adminDeskHelpers';

export function ClientMonogram({
  name,
  size = 'md',
  className,
}: ClientMonogramProps) {
  const sizeClass =
    size === 'sm' ? 'h-7 w-7 text-[11px]' : 'h-8 w-8 text-xs';

  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full border border-border-warm bg-sand/75 font-sans font-semibold text-espresso select-none',
        sizeClass,
        className,
      )}
    >
      {extractInitials(name)}
    </span>
  );
}
