import { CalendarCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRef } from 'react';
import { useBodyScrollLock } from '../../../shared/hooks/useBodyScrollLock';
import { useCopyToClipboard } from '../../../shared/hooks/useCopyToClipboard';
import { useDialogFocus } from '../../../shared/hooks/useDialogFocus';
import { useEscapeKey } from '../../../shared/hooks/useEscapeKey';
import {
  backdropVariants,
  slideOverRightVariants,
} from '../../../shared/lib/motion';
import { PortalEmptyState } from '../../../shared/ui/PortalEmptyState';
import { Skeleton } from '../../../shared/ui/Skeleton';
import { useBookingDrawerController } from '../hooks/useBookingDrawerController';
import type {
  BookingDrawerBodyProps,
  BookingVerificationDrawerProps,
} from '../types/adminBookings.types';
import { AdminRescheduleModal } from './booking-drawer/AdminRescheduleModal';
import { BookingDrawerDepositSection } from './booking-drawer/BookingDrawerDepositSection';
import { BookingDrawerDetailsSection } from './booking-drawer/BookingDrawerDetailsSection';
import { BookingDrawerFooter } from './booking-drawer/BookingDrawerFooter';
import { BookingDrawerHeader } from './booking-drawer/BookingDrawerHeader';
import { BookingDrawerInspoSection } from './booking-drawer/BookingDrawerInspoSection';
import { BookingDrawerPricingSection } from './booking-drawer/BookingDrawerPricingSection';
import { BookingDrawerTravelFeeSection } from './booking-drawer/BookingDrawerTravelFeeSection';
import { DepositActionModal } from './booking-drawer/DepositActionModal';
import { TravelFeeConfirmModal } from './booking-drawer/TravelFeeConfirmModal';

function BookingDrawerBody(props: BookingDrawerBodyProps) {
  const { booking, isMutating, onClose } = props;
  const { copiedKey, copyValue } = useCopyToClipboard();
  const controller = useBookingDrawerController(props);

  useEscapeKey(controller.actionMode === 'none', onClose);

  return (
    <div className="flex h-full flex-col bg-cream text-espresso">
      <BookingDrawerHeader
        booking={booking}
        copiedKey={copiedKey}
        onCopy={copyValue}
        onClose={onClose}
      />

      <div className="flex-1 divide-y divide-border-warm/75 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
        <BookingDrawerDetailsSection
          booking={booking}
          copiedKey={copiedKey}
          onCopy={copyValue}
        />

        <BookingDrawerPricingSection booking={booking} />

        <BookingDrawerTravelFeeSection
          booking={booking}
          isMutating={isMutating}
          onEditTravelFee={() => controller.openActionMode('travel_fee')}
        />

        <BookingDrawerDepositSection
          booking={booking}
          copiedKey={copiedKey}
          onCopy={copyValue}
        />

        <BookingDrawerInspoSection inspoMedia={booking.inspo_media} />
      </div>

      <BookingDrawerFooter
        status={booking.status}
        isMutating={isMutating}
        onApprove={controller.handleApprove}
        onOutcome={controller.handleOutcome}
        onOpenAction={controller.openActionMode}
      />

      <DepositActionModal
        isOpen={
          controller.actionMode === 'reupload' ||
          controller.actionMode === 'decline'
        }
        mode={controller.depositActionMode}
        booking={booking}
        isMutating={isMutating}
        onSubmit={controller.handleReasonSubmit}
        onCancel={controller.closeActionMode}
      />

      <AdminRescheduleModal
        isOpen={controller.actionMode === 'reschedule'}
        booking={booking}
        isMutating={isMutating}
        onSubmit={controller.handleRescheduleSubmit}
        onCancel={controller.closeActionMode}
      />

      <TravelFeeConfirmModal
        isOpen={controller.actionMode === 'travel_fee'}
        booking={booking}
        isMutating={isMutating}
        onSubmit={controller.handleTravelFeeSubmit}
        onCancel={controller.closeActionMode}
      />
    </div>
  );
}

function BookingDrawerFallback({
  isError,
  onClose,
  onRetry,
}: {
  isError: boolean;
  onClose: () => void;
  onRetry?: () => void;
}) {
  useEscapeKey(true, onClose);

  return (
    <div className="flex h-full flex-col bg-cream text-espresso">
      <div className="flex items-center justify-between gap-4 border-b-2 border-b-champagne/75 bg-espresso px-5 py-4 text-cream sm:px-6">
        <p className="font-sans text-base font-semibold text-cream">
          {isError ? 'Booking unavailable' : 'Loading booking'}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close booking verification drawer"
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-cream/20 bg-cream/10 text-cream transition-colors hover:border-blush-400 hover:bg-cream/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blush-400 sm:h-9 sm:w-9"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
        {isError ? (
          <PortalEmptyState
            framed={false}
            icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
            title="Could not load booking details"
            description="Check your connection or verify the reservation link, then try again."
            actionLabel={onRetry ? 'Reload booking' : undefined}
            onAction={onRetry}
          />
        ) : (
          <div aria-hidden="true" className="space-y-5">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-24 w-full rounded-md" />
            <Skeleton className="h-32 w-full rounded-md" />
            <Skeleton className="h-40 w-full rounded-md" />
          </div>
        )}
      </div>
    </div>
  );
}

export function BookingVerificationDrawer(
  props: BookingVerificationDrawerProps,
) {
  const {
    selectedBookingId,
    booking,
    isLoading = false,
    isError = false,
    onRetry,
    isMutating,
    onClose,
  } = props;
  const isOpen =
    booking !== null || Boolean(selectedBookingId) || isLoading || isError;
  const drawerRef = useRef<HTMLDivElement>(null);

  useBodyScrollLock(isOpen);
  useDialogFocus(isOpen, drawerRef);

  const handleClose = () => {
    if (!isMutating) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={backdropVariants}
            onClick={handleClose}
            aria-hidden="true"
            className="fixed inset-0 bg-espresso/50"
          />
          <motion.div
            ref={drawerRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={
              booking
                ? `Booking details for ${booking.reference_code}`
                : 'Booking details'
            }
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={slideOverRightVariants}
            className="relative z-10 h-full w-full max-w-xl border-l border-border-warm bg-cream"
          >
            {booking ? (
              <BookingDrawerBody
                key={booking.id}
                {...props}
                booking={booking}
                onClose={handleClose}
              />
            ) : (
              <BookingDrawerFallback
                isError={isError}
                onClose={handleClose}
                onRetry={onRetry}
              />
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
