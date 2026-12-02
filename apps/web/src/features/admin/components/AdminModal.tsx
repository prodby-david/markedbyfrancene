import { AnimatePresence, motion } from 'motion/react';
import { useBodyScrollLock } from '../../../hooks/useBodyScrollLock';
import { useEscapeKey } from '../../../hooks/useEscapeKey';
import { cn } from '../../../lib/cn';
import { backdropVariants } from '../../../lib/motion';
import { adminModalVariants } from '../utils/adminMotion';
import type { AdminModalProps } from '../types/adminFeature.types';

export function AdminModal({
  isOpen,
  ariaLabel,
  maxWidthClassName = 'max-w-xl',
  align = 'center',
  manageScrollAndEscape = true,
  onClose,
  children,
}: AdminModalProps) {
  useBodyScrollLock(manageScrollAndEscape && isOpen);
  useEscapeKey(manageScrollAndEscape && isOpen, onClose);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className={cn(
            'fixed inset-0 z-50 flex justify-center',
            align === 'top'
              ? 'items-start px-4 pt-16 sm:pt-24'
              : 'items-center p-4',
          )}
        >
          <motion.div
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={backdropVariants}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-espresso/50"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={adminModalVariants}
            className={cn('relative z-10 w-full', maxWidthClassName)}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
