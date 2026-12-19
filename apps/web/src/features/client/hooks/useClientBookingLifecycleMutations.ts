import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  cancelClientBooking,
  createClientBooking,
} from '../../../api/clientPortal.api';
import { catalogQueryKeys, clientQueryKeys } from '../../../api/queryKeys';
import { notifyApiError, notifyInfo, notifySuccess } from '../../../shared/lib/toast';
import type { ClientCancelPayload } from '../../../shared/types/client.types';
import {
  applyOptimisticBookingUpdate,
  rollbackOptimisticBookingUpdate,
} from '../utils/clientBookingCache';
import { invalidateClientBookingQueries } from '../utils/clientBookings';

export function useClientBookingLifecycleMutations() {
  const queryClient = useQueryClient();

  const createBookingMutation = useMutation({
    mutationFn: createClientBooking,
    onSuccess: async (booking) => {
      queryClient.setQueryData(
        clientQueryKeys.bookingDetail(booking.id),
        booking,
      );
      notifySuccess(
        'Slot locked for 15 minutes',
        `Upload your 50% deposit receipt for ${booking.reference_code} to submit your reservation.`,
      );
      await invalidateClientBookingQueries(queryClient, undefined, [
        catalogQueryKeys.availabilityPrefix,
      ]);
    },
  });

  const cancelBookingMutation = useMutation({
    mutationFn: ({
      bookingId,
      payload,
    }: {
      bookingId: string;
      payload: ClientCancelPayload;
    }) => cancelClientBooking(bookingId, payload),
    onMutate: ({ bookingId }) =>
      applyOptimisticBookingUpdate(queryClient, bookingId, (booking) => ({
        ...booking,
        status: 'cancelled_by_client',
      })),
    onSuccess: (booking) => {
      notifyInfo(
        'Booking cancelled',
        `${booking.reference_code} was cancelled and the slot has been released.`,
      );
    },
    onError: (error, variables, context) => {
      rollbackOptimisticBookingUpdate(queryClient, variables.bookingId, context);
      notifyApiError(
        'Unable to cancel booking',
        error,
        'Please check the cancellation cutoff window.',
      );
    },
    onSettled: async (_data, _error, variables) => {
      await invalidateClientBookingQueries(queryClient, variables.bookingId, [
        catalogQueryKeys.availabilityPrefix,
      ]);
    },
  });

  return {
    createBookingMutation,
    cancelBookingMutation,
    isMutating:
      createBookingMutation.isPending || cancelBookingMutation.isPending,
  };
}
