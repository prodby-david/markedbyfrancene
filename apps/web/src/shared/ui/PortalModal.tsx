import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Variants } from 'motion/react';
import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { cn } from '../lib/cn';
import { backdropVariants, editorialEase } from '../lib/motion';
import type { PortalModalProps, PortalModalSize } from '../types/ui.types';
import { portalIconButtonClassName } from './portalControlStyles';

const modalSizeClasses: Record<PortalModalSize, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

const modalDialogVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 8 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.2, ease: editorialEase },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 4,
    transition: { duration: 0.14, ease: editorialEase },
  },
};

const reducedMotionVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.01 } },
  exit: { opacity: 0, transition: { duration: 0.01 } },
};

export function PortalModal({
  isOpen,
  onClose,
  title,
  description,
  size = 'md',
  footer,
  children,
}: PortalModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useBodyScrollLock(isOpen);
  useEscapeKey(isOpen, onClose);
  useDialogFocus(isOpen, dialogRef);

  if (typeof document === 'undefined') {
    return null;
  }

  const overlayVariants = prefersReducedMotion
    ? reducedMotionVariants
    : backdropVariants;
  const dialogVariants = prefersReducedMotion
    ? reducedMotionVariants
    : modalDialogVariants;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          key="portal-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={overlayVariants}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-espresso/50 backdrop-blur-[1px]"
          />
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={dialogVariants}
            className={cn(
              'relative z-10 flex max-h-[85vh] w-full flex-col overflow-hidden rounded-lg border border-border-warm bg-cream text-espresso shadow-xl',
              modalSizeClasses[size],
            )}
          >
            <div className="sticky top-0 z-10 flex shrink-0 items-start justify-between gap-4 border-b border-border-warm bg-cream px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="font-sans text-base font-semibold leading-[1.3] tracking-[-0.015em] text-espresso sm:text-lg"
                >
                  {title}
                </h2>
                {description && (
                  <p
                    id={descriptionId}
                    className="mt-1 text-xs leading-relaxed text-taupe sm:text-sm"
                  >
                    {description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className={portalIconButtonClassName}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {children}
            </div>

            {footer && (
              <div className="shrink-0 border-t border-border-warm bg-cream px-5 py-4 sm:px-6">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
