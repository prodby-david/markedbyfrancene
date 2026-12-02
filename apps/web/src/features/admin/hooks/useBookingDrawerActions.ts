import { useMemo } from 'react';
import type {
  AdminBooking,
  AdminLoyaltyPayload,
  RescheduleBookingPayload,
} from '../../../types/admin.types';
import { findClientLoyaltyByEmail } from '../utils/loyalty';
import { useAdminBookingMutations } from './useAdminBookings';
import { useAdminLoyaltyMutations } from './useAdminLoyalty';

export function useBookingDrawerActions(
  bookings: AdminBooking[],
  selectedBookingId: string | null,
  loyalty: AdminLoyaltyPayload | null | undefined,
  onClose: () => void,
) {
  const bookingMutations = useAdminBookingMutations();
  const loyaltyMutations = useAdminLoyaltyMutations();

  const selectedBooking = useMemo(
    () => bookings.find((booking) => booking.id === selectedBookingId) ?? null,
    [bookings, selectedBookingId],
  );

  const selectedClientLoyalty = useMemo(
    () => findClientLoyaltyByEmail(loyalty, selectedBooking?.client_email),
    [loyalty, selectedBooking?.client_email],
  );

  return {
    booking: selectedBooking,
    clientLoyalty: selectedClientLoyalty,
    loyaltyPolicy: loyalty?.policy ?? null,
    isMutating: bookingMutations.isMutating || loyaltyMutations.isMutating,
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
    onRedeemCoupon: async (couponId: string, bookingReference: string) => {
      await loyaltyMutations.redeemCouponMutation.mutateAsync({
        couponId,
        bookingReference,
      });
    },
  };
}
