import { useCallback, useState } from 'react';
import type {
  BookingManagePanelMode,
  BookingManagePanelProps,
} from '../types/clientFeature.types';
import { canClientModifyBooking } from '../utils/clientBookings';
import { useHoldCountdown } from './useHoldCountdown';

export function useBookingManagePanel({
  booking,
  panelMode,
  onChangeMode,
  onCancel,
}: Pick<
  BookingManagePanelProps,
  'booking' | 'panelMode' | 'onChangeMode' | 'onCancel'
>) {
  const [cancelReason, setCancelReason] = useState('');
  const holdCountdown = useHoldCountdown(
    booking.status === 'pending_deposit' ? booking.hold_expires_at : null,
  );
  const eligibility = canClientModifyBooking(
    holdCountdown.isExpired
      ? {
          ...booking,
          hold_expires_at: new Date(0).toISOString(),
        }
      : booking,
  );

  const setMode = useCallback(
    (nextMode: BookingManagePanelMode) => {
      onChangeMode(nextMode);
    },
    [onChangeMode],
  );

  const closeModal = useCallback(() => {
    setMode('idle');
  }, [setMode]);

  const confirmCancel = async () => {
    try {
      await onCancel(cancelReason.trim() || null);
      setCancelReason('');
      setMode('idle');
    } catch {
      return;
    }
  };

  return {
    panelMode,
    cancelReason,
    setCancelReason,
    eligibility,
    setMode,
    closeModal,
    confirmCancel,
  };
}
