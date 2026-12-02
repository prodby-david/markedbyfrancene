import { Check, Copy, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useBodyScrollLock } from '../../../hooks/useBodyScrollLock';
import { useCopyToClipboard } from '../../../hooks/useCopyToClipboard';
import { useEscapeKey } from '../../../hooks/useEscapeKey';
import {
  backdropVariants,
  slideOverRightVariants,
} from '../../../lib/motion';
import { useBookingDrawerController } from '../hooks/useBookingDrawerController';
import type {
  BookingDrawerBodyProps,
  BookingVerificationDrawerProps,
} from '../types/adminFeature.types';
import { AdminNotice } from './AdminNotice';
import { BookingStatusBadge } from './BookingStatusBadge';
import { ClientMonogram } from './ClientMonogram';
import { BookingDrawerActionForms } from './booking-drawer/BookingDrawerActionForms';
import { BookingDrawerDetailsSection } from './booking-drawer/BookingDrawerDetailsSection';
import { BookingDrawerFooter } from './booking-drawer/BookingDrawerFooter';
import { BookingDrawerReceiptSection } from './booking-drawer/BookingDrawerReceiptSection';

function BookingDrawerBody(props: BookingDrawerBodyProps) {
  const {
    booking,
    clientLoyalty,
    loyaltyPolicy,
    isMutating,
    onClose,
    onRedeemCoupon,
  } = props;
  const { copiedKey, copyValue } = useCopyToClipboard();
  const controller = useBookingDrawerController(props);

  return (
    <div className="flex h-full flex-col bg-cream text-espresso">
      <div className="flex items-start justify-between gap-4 bg-espresso px-5 py-4 text-cream sm:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <ClientMonogram
            name={booking.client_name}
            size="md"
            className="mt-0.5 h-10 w-10 border-cream/20 bg-cream/10 text-sm text-cream"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate font-sans text-base font-semibold leading-[1.3] tracking-[0.005em] text-cream sm:text-lg">
                {booking.client_name}
              </h2>
              <BookingStatusBadge status={booking.status} />
            </div>
            <p className="mt-0.5 text-sm leading-[1.45] tracking-[0.005em] text-cream/80">
              {booking.service_name_snapshot}
            </p>
            <button
              type="button"
              onClick={() => {
                void copyValue('ref', booking.reference_code);
              }}
              aria-label={`Copy reference code ${booking.reference_code}`}
              className="mt-1 inline-flex items-center gap-1.5 rounded-sm font-sans text-xs font-semibold tracking-[0.015em] text-blush-400 transition-colors hover:text-cream active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blush-400 tabular-nums cursor-pointer"
            >
              <span className="font-mono">{booking.reference_code}</span>
              {copiedKey === 'ref' ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-cream">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Copied
                </span>
              ) : (
                <Copy className="h-3 w-3 opacity-85" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close booking verification drawer"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-cream/20 bg-cream/10 text-cream transition-colors hover:border-blush-400 hover:bg-cream/20 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blush-400 cursor-pointer sm:h-9 sm:w-9"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 divide-y divide-border-warm/75 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
        {controller.feedbackError && (
          <div className="pb-5">
            <AdminNotice tone="error" message={controller.feedbackError} />
          </div>
        )}

        <BookingDrawerDetailsSection
          booking={booking}
          clientLoyalty={clientLoyalty}
          loyaltyPolicy={loyaltyPolicy}
          isMutating={isMutating}
          copiedKey={copiedKey}
          onCopy={copyValue}
          onRedeemActiveCoupon={
            onRedeemCoupon ? controller.handleRedeemActiveCoupon : undefined
          }
        />

        <BookingDrawerReceiptSection
          booking={booking}
          copiedKey={copiedKey}
          onCopy={copyValue}
        />

        <BookingDrawerActionForms
          actionMode={controller.actionMode}
          reasonText={controller.reasonText}
          rescheduleDate={controller.rescheduleDate}
          rescheduleTime={controller.rescheduleTime}
          isMutating={isMutating}
          onReasonChange={controller.setReasonText}
          onRescheduleDateChange={controller.setRescheduleDate}
          onRescheduleTimeChange={controller.setRescheduleTime}
          onSubmitReason={controller.handleReasonSubmit}
          onSubmitReschedule={controller.handleRescheduleSubmit}
          onCancel={() => controller.openActionMode('none')}
        />
      </div>

      <BookingDrawerFooter
        status={booking.status}
        isMutating={isMutating}
        onApprove={controller.handleApprove}
        onOutcome={controller.handleOutcome}
        onOpenAction={controller.openActionMode}
      />
    </div>
  );
}

export function BookingVerificationDrawer(
  props: BookingVerificationDrawerProps,
) {
  const { booking, onClose } = props;
  const isOpen = booking !== null;
  useBodyScrollLock(isOpen);
  useEscapeKey(isOpen, onClose);

  return (
    <AnimatePresence>
      {booking && (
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
            aria-label={`Booking details for ${booking.reference_code}`}
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={slideOverRightVariants}
            className="relative z-10 h-full w-full max-w-xl border-l border-border-warm bg-cream"
          >
            <BookingDrawerBody
              key={`${booking.id}-${booking.status}-${booking.start_at}`}
              {...props}
              booking={booking}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
