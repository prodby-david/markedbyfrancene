import { cn } from '../../../lib/cn';
import type { ClientMonogramProps } from '../types/adminFeature.types';

function extractInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'C';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  const first = parts[0][0] ?? '';
  const last = parts[parts.length - 1][0] ?? '';
  return `${first}${last}`.toUpperCase();
}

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
