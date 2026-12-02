import { cn } from '../../../lib/cn';
import type { ClientStatusBadgeProps } from '../types/clientFeature.types';
import { getClientStatusMeta } from '../utils/clientBookings';

export function ClientStatusBadge({ status }: ClientStatusBadgeProps) {
  const meta = getClientStatusMeta(status);

  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5',
        meta.className,
      )}
    >
      {meta.label}
    </span>
  );
}
