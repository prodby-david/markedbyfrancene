import { cn } from '../../../lib/cn';
import type { BookingStatus } from '../../../types/booking.types';
import type { BookingStatusBadgeProps } from '../types/adminFeature.types';

const statusMeta: Record<
  BookingStatus,
  { label: string; pillClass: string; dotClass: string }
> = {
  pending_verification: {
    label: 'Verifying deposit',
    pillClass: 'border-blush-400/50 bg-blush-100 text-rosewood',
    dotClass: 'bg-rosewood',
  },
  pending_deposit: {
    label: 'Pending deposit',
    pillClass: 'border-champagne/60 bg-cream text-espresso',
    dotClass: 'bg-champagne',
  },
  confirmed: {
    label: 'Confirmed',
    pillClass: 'border-border-warm bg-cream text-espresso',
    dotClass: 'bg-espresso',
  },
  completed: {
    label: 'Completed',
    pillClass: 'border-border-warm bg-sand text-espresso',
    dotClass: 'bg-taupe',
  },
  cancelled_by_client: {
    label: 'Cancelled',
    pillClass: 'border-border-warm bg-sand text-taupe',
    dotClass: 'bg-taupe/60',
  },
  declined_by_admin: {
    label: 'Declined',
    pillClass: 'border-blush-400/40 bg-blush-100 text-rosewood',
    dotClass: 'bg-rosewood/70',
  },
  expired: {
    label: 'Expired',
    pillClass: 'border-border-warm bg-sand text-taupe',
    dotClass: 'bg-taupe/60',
  },
  no_show: {
    label: 'No-show',
    pillClass: 'border-blush-400/40 bg-blush-100 text-rosewood',
    dotClass: 'bg-rosewood/70',
  },
};

export function BookingStatusBadge({ status }: BookingStatusBadgeProps) {
  const { label, pillClass, dotClass } = statusMeta[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-sans text-xs font-medium leading-5',
        pillClass,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('h-1.5 w-1.5 shrink-0 rounded-full', dotClass)}
      />
      <span>{label}</span>
    </span>
  );
}
