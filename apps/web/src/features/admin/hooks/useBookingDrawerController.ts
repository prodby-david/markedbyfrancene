import { useState } from 'react';
import { formatPhpFromCentavos } from '../../../shared/lib/currency';
import { notifyApiError, notifyInfo, notifySuccess } from '../../../shared/lib/toast';
import type { RescheduleBookingPayload } from '../../../shared/types/admin.types';
import type {
  BookingDrawerActionMode,
  BookingDrawerBodyProps,
  DepositActionMode,
} from '../types/adminBookings.types';

export function useBookingDrawerController({
  booking,
  onApproveDeposit,
  onRequestReupload,
  onDeclineBooking,
  onRescheduleBooking,
  onCompleteBooking,
  onNoShowBooking,
  onUpdateTravelFee,
}: BookingDrawerBodyProps) {
  const [actionMode, setActionMode] = useState<BookingDrawerActionMode>('none');
  const [depositActionMode, setDepositActionMode] =
    useState<DepositActionMode>('reupload');

  const openActionMode = (mode: BookingDrawerActionMode) => {
    if (mode === 'reupload' || mode === 'decline') {
      setDepositActionMode(mode);
    }
    setActionMode(mode);
  };

  const closeActionMode = () => {
    setActionMode('none');
  };

  const handleApprove = async () => {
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

  const handleReasonSubmit = async (
    mode: DepositActionMode,
    reason: string,
  ) => {
    try {
      if (mode === 'reupload') {
        await onRequestReupload(booking.id, reason);
        notifySuccess(
          'Re-upload requested',
          'Booking returned to pending deposit with a renewed hold window.',
        );
      } else {
        await onDeclineBooking(booking.id, reason);
        notifyInfo(
          'Reservation declined',
          'The occupied time slot has been released.',
        );
      }
      setActionMode('none');
    } catch (error) {
      notifyApiError(
        'Booking update failed',
        error,
        'Action failed. Please try again.',
      );
    }
  };

  const handleRescheduleSubmit = async (payload: RescheduleBookingPayload) => {
    try {
      await onRescheduleBooking(booking.id, payload);
      setActionMode('none');
      notifySuccess('Appointment rescheduled', 'Updated booking schedule.');
    } catch (error) {
      notifyApiError('Unable to reschedule booking', error);
    }
  };

  const handleTravelFeeSubmit = async (travelFeeCentavos: number) => {
    try {
      await onUpdateTravelFee(booking.id, travelFeeCentavos);
      setActionMode('none');
      notifySuccess(
        'Transportation fee confirmed',
        `Round-trip fee set to ${formatPhpFromCentavos(travelFeeCentavos)}.`,
      );
    } catch (error) {
      notifyApiError('Unable to update transportation fee', error);
    }
  };

  const handleOutcome = async (outcome: 'completed' | 'no_show') => {
    try {
      if (outcome === 'completed') {
        await onCompleteBooking(booking.id);
        notifySuccess(
          'Session completed',
          'Booking marked as completed.',
        );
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

  return {
    actionMode,
    depositActionMode,
    openActionMode,
    closeActionMode,
    handleApprove,
    handleReasonSubmit,
    handleRescheduleSubmit,
    handleTravelFeeSubmit,
    handleOutcome,
  };
}
