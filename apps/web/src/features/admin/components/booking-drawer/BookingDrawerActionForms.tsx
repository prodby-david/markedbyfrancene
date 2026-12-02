import { AnimatePresence, motion } from 'motion/react';
import { PortalButton } from '../../../../components/ui/PortalButton';
import type { BookingDrawerActionFormsProps } from '../../types/adminFeature.types';
import { adminAccordionVariants } from '../../utils/adminMotion';

export function BookingDrawerActionForms({
  actionMode,
  reasonText,
  rescheduleDate,
  rescheduleTime,
  isMutating,
  onReasonChange,
  onRescheduleDateChange,
  onRescheduleTimeChange,
  onSubmitReason,
  onSubmitReschedule,
  onCancel,
}: BookingDrawerActionFormsProps) {
  return (
    <AnimatePresence mode="wait">
      {(actionMode === 'reupload' || actionMode === 'decline') && (
        <motion.section
          key={actionMode}
          initial="collapsed"
          animate="expanded"
          exit="collapsed"
          variants={adminAccordionVariants}
          className="overflow-hidden py-5"
        >
          <div className="space-y-3 rounded-md bg-blush-100/55 p-4">
            <label
              htmlFor="admin-booking-reason"
              className="block text-sm font-medium text-espresso"
            >
              {actionMode === 'reupload'
                ? 'Re-upload rejection reason'
                : 'Decline or cancellation reason'}
            </label>
            <textarea
              id="admin-booking-reason"
              rows={3}
              disabled={isMutating}
              value={reasonText}
              onChange={(event) => onReasonChange(event.target.value)}
              placeholder={
                actionMode === 'reupload'
                  ? 'Reference number is cropped off. Please upload an uncropped screenshot.'
                  : 'Artist unavailable for out-of-town dispatch on this date.'
              }
              className="w-full rounded-md border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-espresso caret-rosewood placeholder:text-taupe active:border-rosewood focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55"
            />
            <div className="flex flex-wrap gap-2">
              <PortalButton
                variant="accent"
                size="sm"
                disabled={isMutating}
                onClick={() => {
                  void onSubmitReason();
                }}
              >
                {actionMode === 'reupload'
                  ? 'Send re-upload request'
                  : 'Confirm decline'}
              </PortalButton>
              <PortalButton
                variant="secondary"
                size="sm"
                disabled={isMutating}
                onClick={onCancel}
              >
                Cancel
              </PortalButton>
            </div>
          </div>
        </motion.section>
      )}

      {actionMode === 'reschedule' && (
        <motion.section
          key="reschedule"
          initial="collapsed"
          animate="expanded"
          exit="collapsed"
          variants={adminAccordionVariants}
          className="overflow-hidden py-5"
        >
          <div className="space-y-3 rounded-md bg-sand/55 p-4">
            <h3 className="font-sans text-sm font-semibold text-espresso">
              Reschedule in Asia/Manila
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="admin-reschedule-date"
                  className="text-xs font-medium text-taupe"
                >
                  New date (PHT)
                </label>
                <input
                  id="admin-reschedule-date"
                  type="date"
                  value={rescheduleDate}
                  onChange={(event) =>
                    onRescheduleDateChange(event.target.value)
                  }
                  className="h-11 rounded-md border border-border-warm bg-cream px-3 text-sm text-espresso tabular-nums focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-rosewood"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="admin-reschedule-time"
                  className="text-xs font-medium text-taupe"
                >
                  New start time (PHT)
                </label>
                <input
                  id="admin-reschedule-time"
                  type="time"
                  value={rescheduleTime}
                  onChange={(event) =>
                    onRescheduleTimeChange(event.target.value)
                  }
                  className="h-11 rounded-md border border-border-warm bg-cream px-3 text-sm text-espresso tabular-nums focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-rosewood"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <PortalButton
                variant="primary"
                size="sm"
                disabled={isMutating}
                onClick={() => {
                  void onSubmitReschedule();
                }}
              >
                Save new slot
              </PortalButton>
              <PortalButton
                variant="secondary"
                size="sm"
                disabled={isMutating}
                onClick={onCancel}
              >
                Cancel
              </PortalButton>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
