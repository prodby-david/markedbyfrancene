import { motion } from 'motion/react';
import { cn } from '../../../shared/lib/cn';
import type { AdminNoticeProps } from '../types/adminNav.types';
import { adminRevealVariants } from '../utils/adminMotion';

export function AdminNotice({ tone, message, className }: AdminNoticeProps) {
  return (
    <motion.div
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
      aria-atomic="true"
      initial="hidden"
      animate="visible"
      variants={adminRevealVariants}
      className={cn(
        'rounded-md border px-4 py-3 text-sm font-medium leading-[1.4]',
        tone === 'error'
          ? 'border-rosewood bg-blush-100 text-rosewood'
          : 'border-champagne bg-sand/60 text-espresso',
        className,
      )}
    >
      {message}
    </motion.div>
  );
}
