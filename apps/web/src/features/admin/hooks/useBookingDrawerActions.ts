import { useMemo } from 'react';
import type {
  AdminBooking,
  RescheduleBookingPayload,
} from '../../../shared/types/admin.types';
import {
  useAdminBookingDetailQuery,
  useAdminBookingMutations,
} from './useAdminBookings';

export function useBookingDrawerActions(
  bookings: AdminBooking[],
  selectedBookingId: string | null,
  onClose: () => void,
) {
  const bookingMutations = useAdminBookingMutations();
  const detailQuery = useAdminBookingDetailQuery(selectedBookingId);

  const listBooking = useMemo(
    () => bookings.find((booking) => booking.id === selectedBookingId) ?? null,
    [bookings, selectedBookingId],
  );

  const selectedBooking = detailQuery.data ?? listBooking;

  return {
    selectedBookingId,
    booking: selectedBooking,
    isLoading:
      Boolean(selectedBookingId) && !selectedBooking && detailQuery.isLoading,
    isError:
      Boolean(selectedBookingId) && !selectedBooking && detailQuery.isError,
    onRetry: () => {
      void detailQuery.refetch();
    },
    isMutating: bookingMutations.isMutating,
    onClose,
    onApproveDeposit: async (bookingId: string) => {
      await bookingMutations.approveDepositMutation.mutateAsync(bookingId);
    },
    onRequestReupload: async (bookingId: string, reason: string) => {
      await bookingMutations.requestReuploadMutation.mutateAsync({
        bookingId,
        reason,
      });
    },
    onDeclineBooking: async (bookingId: string, reason: string) => {
      await bookingMutations.declineBookingMutation.mutateAsync({
        bookingId,
        reason,
      });
    },
    onRescheduleBooking: async (
      bookingId: string,
      payload: RescheduleBookingPayload,
    ) => {
      await bookingMutations.rescheduleBookingMutation.mutateAsync({
        bookingId,
        payload,
      });
    },
    onCompleteBooking: async (bookingId: string) =>
      bookingMutations.completeBookingMutation.mutateAsync(bookingId),
    onNoShowBooking: async (bookingId: string) => {
      await bookingMutations.noShowBookingMutation.mutateAsync(bookingId);
    },
    onUpdateTravelFee: async (bookingId: string, travelFeeCentavos: number) => {
      await bookingMutations.updateTravelFeeMutation.mutateAsync({
        bookingId,
        travelFeeCentavos,
      });
    },
  };
}
