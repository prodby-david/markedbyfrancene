import { useState } from 'react';
import {
  formatManilaIsoDate,
  formatManilaTimeInput,
} from '../../../lib/datetime';
import { formatLoyaltyCouponDiscount } from '../../../lib/loyalty';
import { notifyApiError, notifyInfo, notifySuccess } from '../../../lib/toast';
import type {
  BookingDrawerActionMode,
  BookingDrawerBodyProps,
} from '../types/adminFeature.types';

export function useBookingDrawerController({
  booking,
  clientLoyalty,
  onApproveDeposit,
  onRequestReupload,
  onDeclineBooking,
  onRescheduleBooking,
  onCompleteBooking,
  onNoShowBooking,
  onRedeemCoupon,
}: BookingDrawerBodyProps) {
  const [actionMode, setActionMode] = useState<BookingDrawerActionMode>('none');
  const [reasonText, setReasonText] = useState('');
  const [rescheduleDate, setRescheduleDate] = useState(() =>
    formatManilaIsoDate(booking.start_at),
  );
  const [rescheduleTime, setRescheduleTime] = useState(() =>
    formatManilaTimeInput(booking.start_at),
  );
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const activeCoupon = clientLoyalty?.active_coupon ?? null;

  const openActionMode = (mode: BookingDrawerActionMode) => {
    setActionMode(mode);
    setFeedbackError(null);
  };

  const handleApprove = async () => {
    setFeedbackError(null);
    try {
      await onApproveDeposit(booking.id);
      setActionMode('none');
      notifySuccess(
        'Deposit verified',
        `${booking.client_name}'s slot is now locked and confirmed.`,
      );
    } catch (error) {
      notifyApiError('Unable to approve deposit', error);
    }
  };

  const handleReasonSubmit = async () => {
    setFeedbackError(null);
    if (!reasonText.trim()) {
      setFeedbackError(
        actionMode === 'reupload'
          ? 'Enter a clear reason so the client knows what to re-upload.'
          : 'Enter a reason before declining this reservation.',
      );
      return;
    }

    try {
      if (actionMode === 'reupload') {
        await onRequestReupload(booking.id, reasonText.trim());
        notifySuccess(
          'Re-upload requested',
          'Booking returned to pending deposit with a renewed hold window.',
        );
      } else if (actionMode === 'decline') {
        await onDeclineBooking(booking.id, reasonText.trim());
        notifyInfo(
          'Reservation declined',
          'The occupied time slot has been released.',
        );
      }
      setReasonText('');
      setActionMode('none');
    } catch (error) {
      notifyApiError(
        'Booking update failed',
        error,
        'Action failed. Please try again.',
      );
    }
  };

  const handleRescheduleSubmit = async () => {
    setFeedbackError(null);
    if (!rescheduleDate || !rescheduleTime) {
      setFeedbackError('Select both a new Asia/Manila date and start time.');
      return;
    }
    try {
      await onRescheduleBooking(booking.id, {
        date: rescheduleDate,
        start_time: rescheduleTime,
      });
      setActionMode('none');
      notifySuccess(
        'Appointment rescheduled',
        'Updated booking schedule in Asia/Manila time.',
      );
    } catch (error) {
      notifyApiError('Unable to reschedule booking', error);
    }
  };

  const handleOutcome = async (outcome: 'completed' | 'no_show') => {
    setFeedbackError(null);
    try {
      if (outcome === 'completed') {
        const result = await onCompleteBooking(booking.id);
        if (result.issued_coupon) {
          notifySuccess(
            'Session completed',
            `Milestone reached! Coupon ${result.issued_coupon.code} (${formatLoyaltyCouponDiscount(result.issued_coupon)}) issued automatically.`,
          );
        } else {
          notifySuccess(
            'Session completed',
            'Verified client review is now unlocked.',
          );
        }
      } else {
        await onNoShowBooking(booking.id);
        notifyInfo(
          'Marked as no-show',
          `${booking.client_name}'s reservation was marked as no-show.`,
        );
      }
      setActionMode('none');
    } catch (error) {
      notifyApiError('Unable to update outcome', error);
    }
  };

  const handleRedeemActiveCoupon = async () => {
    if (!activeCoupon || !onRedeemCoupon) {
      return;
    }
    setFeedbackError(null);
    try {
      await onRedeemCoupon(activeCoupon.id, booking.reference_code);
    } catch {
      return;
    }
  };

  return {
    actionMode,
    openActionMode,
    reasonText,
    setReasonText,
    rescheduleDate,
    setRescheduleDate,
    rescheduleTime,
    setRescheduleTime,
    feedbackError,
    handleApprove,
    handleReasonSubmit,
    handleRescheduleSubmit,
    handleOutcome,
    handleRedeemActiveCoupon,
  };
}
