import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Variants } from 'motion/react';
import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { backdropVariants, editorialEase } from '../lib/motion';
import type { PortalSidebarDrawerProps } from '../types/ui.types';
import { PortalBrandMark } from './PortalBrandMark';
import { portalIconButtonClassName } from './portalControlStyles';

const drawerLeftVariants: Variants = {
  hidden: { x: '-100%' },
  visible: {
    x: 0,
    transition: { duration: 0.22, ease: editorialEase },
  },
  exit: {
    x: '-100%',
    transition: { duration: 0.16, ease: editorialEase },
  },
};

const reducedMotionVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.01 } },
  exit: { opacity: 0, transition: { duration: 0.01 } },
};

export function PortalSidebarDrawer({
  isOpen,
  onClose,
  brandTo,
  brandAriaLabel,
  brandSubtitle,
  dialogAriaLabel,
  closeAriaLabel,
  children,
  footer,
}: PortalSidebarDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useDialogFocus(isOpen, drawerRef);

  if (typeof document === 'undefined') {
    return null;
  }

  const overlayVariants = prefersReducedMotion
    ? reducedMotionVariants
    : backdropVariants;
  const panelVariants = prefersReducedMotion
    ? reducedMotionVariants
    : drawerLeftVariants;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          key="portal-sidebar-drawer"
          className="fixed inset-0 z-50 lg:hidden"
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
            ref={drawerRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={dialogAriaLabel}
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={panelVariants}
            className="fixed inset-y-0 left-0 z-10 flex w-72 max-w-[85vw] flex-col border-r border-border-warm/75 bg-cream text-espresso shadow-xl"
          >
            <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border-warm/60 bg-cream px-4">
              <PortalBrandMark
                to={brandTo}
                ariaLabel={brandAriaLabel}
                showText
                subtitle={brandSubtitle}
                onClick={onClose}
                className="min-w-0 flex-1"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label={closeAriaLabel}
                className={portalIconButtonClassName}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
              {children}
            </div>

            {footer && (
              <div className="shrink-0 border-t border-border-warm/60 bg-cream px-4 py-4">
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
