import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  approveBookingDeposit,
  completeAdminBooking,
  declineAdminBooking,
  fetchAdminBooking,
  fetchAdminBookings,
  markNoShowAdminBooking,
  requestBookingDepositReupload,
  rescheduleAdminBooking,
  updateAdminBookingTravelFee,
} from '../../../api/adminBookings.api';
import { adminQueryKeys, catalogQueryKeys } from '../../../api/queryKeys';
import { useAuthUser } from '../../../shared/hooks/useAuthUser';
import type {
  AdminBooking,
  AdminBookingFilters,
  AdminBookingsPageResponse,
  RescheduleBookingPayload,
} from '../../../shared/types/admin.types';
import type { BookingStatus } from '../../../shared/types/booking.types';

function normalizeAdminBookingFilters(
  filters?: AdminBookingFilters,
): AdminBookingFilters {
  const trimmedSearch = filters?.search?.trim();
  return {
    status: filters?.status ?? 'all',
    ...(trimmedSearch ? { search: trimmedSearch } : {}),
    page: filters?.page ?? 1,
    per_page: filters?.per_page ?? 25,
  };
}

export function useAdminBookingDetailQuery(bookingId: string | null) {
  const { data: user } = useAuthUser();

  return useQuery({
    queryKey: adminQueryKeys.bookingDetail(bookingId ?? ''),
    queryFn: ({ signal }) =>
      bookingId
        ? fetchAdminBooking(bookingId, signal)
        : Promise.reject(new Error('Booking ID is required.')),
    enabled: user?.role === 'admin' && Boolean(bookingId),
    staleTime: 10_000,
  });
}

export function useAdminBookingsQuery(
  filters?: AdminBookingFilters,
  options?: { enabled?: boolean },
) {
  const { data: user } = useAuthUser();
  const normalizedFilters = normalizeAdminBookingFilters(filters);

  return useQuery({
    queryKey: adminQueryKeys.bookings(normalizedFilters),
    queryFn: ({ signal }) => fetchAdminBookings(normalizedFilters, signal),
    enabled: (options?.enabled ?? true) && user?.role === 'admin',
    placeholderData: keepPreviousData,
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
        queryKey: adminQueryKeys.bookingDetailPrefix,
      }),
      queryClient.invalidateQueries({
        queryKey: catalogQueryKeys.availabilityPrefix,
      }),
    ]);
  };

  const applyOptimisticStatus = async (
    bookingId: string,
    status: BookingStatus,
  ) => {
    const detailKey = adminQueryKeys.bookingDetail(bookingId);
    await Promise.all([
      queryClient.cancelQueries({
        queryKey: adminQueryKeys.bookingsPrefix,
      }),
      queryClient.cancelQueries({
        queryKey: detailKey,
      }),
    ]);
    const snapshots = queryClient.getQueriesData<AdminBookingsPageResponse>({
      queryKey: adminQueryKeys.bookingsPrefix,
    });
    queryClient.setQueriesData<AdminBookingsPageResponse>(
      { queryKey: adminQueryKeys.bookingsPrefix },
      (current) =>
        current
          ? {
              ...current,
              data: current.data.map((booking) =>
                booking.id === bookingId ? { ...booking, status } : booking,
              ),
            }
          : current,
    );
    const previousDetail = queryClient.getQueryData<AdminBooking>(detailKey);
    if (previousDetail) {
      queryClient.setQueryData<AdminBooking>(detailKey, {
        ...previousDetail,
        status,
      });
    }
    return { snapshots, detailKey, previousDetail };
  };

  const rollbackBookingSnapshots = (context?: {
    snapshots: Array<
      [readonly unknown[], AdminBookingsPageResponse | undefined]
    >;
    detailKey: readonly string[];
    previousDetail?: AdminBooking;
  }) => {
    if (!context) {
      return;
    }
    for (const [key, data] of context.snapshots) {
      queryClient.setQueryData(key, data);
    }
    if (context.previousDetail) {
      queryClient.setQueryData(context.detailKey, context.previousDetail);
    }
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
    onMutate: ({ bookingId }) =>
      applyOptimisticStatus(bookingId, 'pending_deposit'),
    onError: (_error, _variables, context) => {
      rollbackBookingSnapshots(context);
    },
    onSettled: invalidateBookings,
  });

  const declineBookingMutation = useMutation({
    mutationFn: ({
      bookingId,
      reason,
    }: {
      bookingId: string;
      reason: string;
    }) => declineAdminBooking(bookingId, reason),
    onMutate: ({ bookingId }) =>
      applyOptimisticStatus(bookingId, 'declined_by_admin'),
    onError: (_error, _variables, context) => {
      rollbackBookingSnapshots(context);
    },
    onSettled: invalidateBookings,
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
    onMutate: (bookingId: string) =>
      applyOptimisticStatus(bookingId, 'completed'),
    onError: (_error, _variables, context) => {
      rollbackBookingSnapshots(context);
    },
    onSettled: invalidateBookings,
  });

  const noShowBookingMutation = useMutation({
    mutationFn: markNoShowAdminBooking,
    onMutate: (bookingId: string) => applyOptimisticStatus(bookingId, 'no_show'),
    onError: (_error, _variables, context) => {
      rollbackBookingSnapshots(context);
    },
    onSettled: invalidateBookings,
  });

  const updateTravelFeeMutation = useMutation({
    mutationFn: ({
      bookingId,
      travelFeeCentavos,
    }: {
      bookingId: string;
      travelFeeCentavos: number;
    }) => updateAdminBookingTravelFee(bookingId, travelFeeCentavos),
    onSuccess: invalidateBookings,
  });

  const isMutating =
    approveDepositMutation.isPending ||
    requestReuploadMutation.isPending ||
    declineBookingMutation.isPending ||
    rescheduleBookingMutation.isPending ||
    completeBookingMutation.isPending ||
    noShowBookingMutation.isPending ||
    updateTravelFeeMutation.isPending;

  return {
    approveDepositMutation,
    requestReuploadMutation,
    declineBookingMutation,
    rescheduleBookingMutation,
    completeBookingMutation,
    noShowBookingMutation,
    updateTravelFeeMutation,
    isMutating,
  };
}
