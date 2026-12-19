import { AnimatePresence, motion } from 'motion/react';
import { cn } from '../lib/cn';
import { snappyTransition } from '../lib/motion';
import type { BookingStatus } from '../types/booking.types';

interface BookingStatusVisual {
  label: string;
  clientLabel?: string;
  pillClass: string;
  dotClass: string;
}

const BOOKING_STATUS_META: Record<BookingStatus, BookingStatusVisual> = {
  pending_verification: {
    label: 'Verifying deposit',
    clientLabel: 'Verifying receipt',
    pillClass: 'border-blush-400/50 bg-blush-100 text-rosewood',
    dotClass: 'bg-rosewood',
  },
  pending_deposit: {
    label: 'Pending deposit',
    clientLabel: 'Deposit required',
    pillClass: 'border-champagne/60 bg-cream text-espresso',
    dotClass: 'bg-champagne',
  },
  confirmed: {
    label: 'Confirmed',
    pillClass: 'border-border-warm/80 bg-cream text-espresso',
    dotClass: 'bg-espresso',
  },
  completed: {
    label: 'Completed',
    pillClass: 'border-border-warm/65 bg-sand/55 text-espresso',
    dotClass: 'bg-taupe',
  },
  cancelled_by_client: {
    label: 'Cancelled',
    pillClass: 'border-border-warm/65 bg-sand/50 text-taupe',
    dotClass: 'bg-taupe/60',
  },
  declined_by_admin: {
    label: 'Declined',
    pillClass: 'border-blush-400/35 bg-blush-100/75 text-rosewood',
    dotClass: 'bg-rosewood/70',
  },
  expired: {
    label: 'Expired',
    clientLabel: 'Hold expired',
    pillClass: 'border-border-warm/65 bg-sand/50 text-taupe',
    dotClass: 'bg-taupe/60',
  },
  no_show: {
    label: 'No-show',
    pillClass: 'border-blush-400/35 bg-blush-100/75 text-rosewood',
    dotClass: 'bg-rosewood/70',
  },
};

export interface BookingStatusBadgeProps {
  status: BookingStatus;
  variant?: 'admin' | 'client';
}

export function BookingStatusBadge({
  status,
  variant = 'admin',
}: BookingStatusBadgeProps) {
  const meta = BOOKING_STATUS_META[status];
  const label =
    variant === 'client' ? (meta.clientLabel ?? meta.label) : meta.label;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={status}
        initial={{ opacity: 0.4, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0.4, scale: 0.94 }}
        transition={snappyTransition}
        className={cn(
          'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-sans text-xs font-medium leading-[1.35]',
          meta.pillClass,
        )}
      >
        <span
          aria-hidden="true"
          className={cn('h-1.5 w-1.5 shrink-0 rounded-full', meta.dotClass)}
        />
        <span>{label}</span>
      </motion.span>
    </AnimatePresence>
  );
}
