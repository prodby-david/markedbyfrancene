import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PortalEmptyState } from '../../../../components/ui/PortalEmptyState';
import { portalIconButtonClassName } from '../../../../components/ui/portalControlStyles';
import { Skeleton } from '../../../../components/ui/Skeleton';
import { useBodyScrollLock } from '../../../../hooks/useBodyScrollLock';
import { useEscapeKey } from '../../../../hooks/useEscapeKey';
import {
  backdropVariants,
  slideOverRightVariants,
} from '../../../../lib/motion';
import type { BookingDetailDrawerProps } from '../../types/clientFeature.types';
import { BookingDossierPanel } from './BookingDossierPanel';

export function BookingDetailDrawer({
  booking,
  isLoading,
  isError,
  onRetry,
  onClose,
}: BookingDetailDrawerProps) {
  const isOpen = booking !== null || isLoading || isError;
  useBodyScrollLock(isOpen);
  useEscapeKey(isOpen, onClose);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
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
            aria-label="Booking details"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={slideOverRightVariants}
            className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-border-warm bg-cream text-espresso"
          >
            <div className="flex items-center justify-between border-b border-border-warm bg-sand/45 px-5 py-3.5 sm:px-6">
              <h2 className="font-sans text-base font-semibold text-espresso">
                Booking details
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close booking details drawer"
                className={portalIconButtonClassName}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-44 w-full" />
                </div>
              ) : isError || !booking ? (
                <PortalEmptyState
                  title="Unable to load booking"
                  description="Check your connection or sign in once client booking endpoints are enabled."
                  actionLabel="Retry"
                  onAction={onRetry}
                />
              ) : (
                <BookingDossierPanel
                  key={booking.id}
                  booking={booking}
                  showDetailRouteLink
                />
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
