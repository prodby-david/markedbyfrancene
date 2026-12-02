import { useCallback, useMemo, useState } from 'react';
import { useAvailabilityCalendar } from '../../../hooks/useAvailabilityCalendar';
import { useAvailabilitySlotsQuery } from '../../../hooks/useAvailabilitySlotsQuery';
import type {
  BookingManagePanelMode,
  BookingManagePanelProps,
} from '../types/clientFeature.types';
import { canClientModifyBooking } from '../utils/clientBookings';

export function useBookingManagePanel({
  booking,
  onReschedule,
  onCancel,
}: Pick<BookingManagePanelProps, 'booking' | 'onReschedule' | 'onCancel'>) {
  const [panelMode, setPanelMode] = useState<BookingManagePanelMode>('idle');
  const [cancelReason, setCancelReason] = useState('');
  const [selectedSlotUtc, setSelectedSlotUtc] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const eligibility = canClientModifyBooking(booking);
  const calendar = useAvailabilityCalendar();

  const addonIds = useMemo(
    () => Array.from(new Set(booking.addons.map((addon) => addon.service_addon_id))),
    [booking.addons],
  );

  const slotsParams =
    panelMode === 'reschedule' && calendar.selectedIsoDate
      ? {
          date: calendar.selectedIsoDate,
          service_id: booking.service_id,
          addon_ids: addonIds,
        }
      : null;

  const {
    data: slots = [],
    isLoading: slotsLoading,
    isError: slotsError,
    refetch: refetchSlotsQuery,
  } = useAvailabilitySlotsQuery(slotsParams);

  const setMode = useCallback((nextMode: BookingManagePanelMode) => {
    setValidationError(null);
    setSelectedSlotUtc(null);
    setPanelMode(nextMode);
  }, []);

  const toggleMode = useCallback(
    (targetMode: Exclude<BookingManagePanelMode, 'idle'>) => {
      setMode(panelMode === targetMode ? 'idle' : targetMode);
    },
    [panelMode, setMode],
  );

  const selectDate = useCallback(
    (isoDate: string) => {
      calendar.setSelectedIsoDate(isoDate);
      setSelectedSlotUtc(null);
      setValidationError(null);
    },
    [calendar],
  );

  const refetchSlots = useCallback(() => {
    void refetchSlotsQuery();
  }, [refetchSlotsQuery]);

  const confirmReschedule = async () => {
    setValidationError(null);
    if (!selectedSlotUtc) {
      setValidationError('Pick an available date and start time first.');
      return;
    }
    try {
      await onReschedule(selectedSlotUtc);
      setMode('idle');
    } catch {
      return;
    }
  };

  const confirmCancel = async () => {
    setValidationError(null);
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
    selectedSlotUtc,
    setSelectedSlotUtc,
    validationError,
    eligibility,
    calendar,
    slots,
    slotsLoading,
    slotsError,
    setMode,
    toggleMode,
    selectDate,
    refetchSlots,
    confirmReschedule,
    confirmCancel,
  };
}
