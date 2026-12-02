import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  approveBookingDeposit,
  completeAdminBooking,
  declineAdminBooking,
  fetchAdminBookings,
  markNoShowAdminBooking,
  requestBookingDepositReupload,
  rescheduleAdminBooking,
} from '../../../api/admin.api';
import { adminQueryKeys, catalogQueryKeys } from '../../../api/queryKeys';
import { useAuthUser } from '../../../hooks/useAuthUser';
import type {
  AdminBookingFilters,
  RescheduleBookingPayload,
} from '../../../types/admin.types';

export function useAdminBookingsQuery(filters?: AdminBookingFilters) {
  const { data: user } = useAuthUser();

  return useQuery({
    queryKey: adminQueryKeys.bookings(filters),
    queryFn: ({ signal }) => fetchAdminBookings(filters, signal),
    enabled: user?.role === 'admin',
    staleTime: 15_000,
  });
}

export function useAdminBookingMutations() {
  const queryClient = useQueryClient();

  const invalidateBookings = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: adminQueryKeys.bookingsPrefix,
      }),
      queryClient.invalidateQueries({
        queryKey: catalogQueryKeys.availabilityPrefix,
      }),
    ]);
  };

  const approveDepositMutation = useMutation({
    mutationFn: approveBookingDeposit,
    onSuccess: invalidateBookings,
  });

  const requestReuploadMutation = useMutation({
    mutationFn: ({
      bookingId,
      reason,
    }: {
      bookingId: string;
      reason: string;
    }) => requestBookingDepositReupload(bookingId, reason),
    onSuccess: invalidateBookings,
  });

  const declineBookingMutation = useMutation({
    mutationFn: ({
      bookingId,
      reason,
    }: {
      bookingId: string;
      reason: string;
    }) => declineAdminBooking(bookingId, reason),
    onSuccess: invalidateBookings,
  });

  const rescheduleBookingMutation = useMutation({
    mutationFn: ({
      bookingId,
      payload,
    }: {
      bookingId: string;
      payload: RescheduleBookingPayload;
    }) => rescheduleAdminBooking(bookingId, payload),
    onSuccess: invalidateBookings,
  });

  const completeBookingMutation = useMutation({
    mutationFn: completeAdminBooking,
    onSuccess: async () => {
      await Promise.all([
        invalidateBookings(),
        queryClient.invalidateQueries({ queryKey: adminQueryKeys.loyalty }),
      ]);
    },
  });

  const noShowBookingMutation = useMutation({
    mutationFn: markNoShowAdminBooking,
    onSuccess: invalidateBookings,
  });

  const isMutating =
    approveDepositMutation.isPending ||
    requestReuploadMutation.isPending ||
    declineBookingMutation.isPending ||
    rescheduleBookingMutation.isPending ||
    completeBookingMutation.isPending ||
    noShowBookingMutation.isPending;

  return {
    approveDepositMutation,
    requestReuploadMutation,
    declineBookingMutation,
    rescheduleBookingMutation,
    completeBookingMutation,
    noShowBookingMutation,
    isMutating,
  };
}
