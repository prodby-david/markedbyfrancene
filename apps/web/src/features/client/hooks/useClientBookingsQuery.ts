import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  fetchClientBooking,
  fetchClientBookings,
} from '../../../api/clientPortal.api';
import { clientQueryKeys } from '../../../api/queryKeys';
import { useAuthUser } from '../../../shared/hooks/useAuthUser';
import type { ClientBookingFilters } from '../../../shared/types/client.types';

export function useClientBookingsQuery(filters?: ClientBookingFilters) {
  const { data: user } = useAuthUser();
  const normalizedFilters: ClientBookingFilters = {
    page: filters?.page ?? 1,
    per_page: filters?.per_page ?? 50,
    ...(filters?.status ? { status: filters.status } : {}),
  };

  return useQuery({
    queryKey: clientQueryKeys.bookings(normalizedFilters),
    queryFn: ({ signal }) => fetchClientBookings(normalizedFilters, signal),
    enabled: user?.role === 'client',
    placeholderData: keepPreviousData,
    retry: false,
    staleTime: 15_000,
  });
}

export function useClientBookingDetailQuery(bookingId: string | null) {
  const { data: user } = useAuthUser();

  return useQuery({
    queryKey: clientQueryKeys.bookingDetail(bookingId ?? ''),
    queryFn: ({ signal }) =>
      bookingId
        ? fetchClientBooking(bookingId, signal)
        : Promise.reject(new Error('Booking ID is required.')),
    enabled: user?.role === 'client' && Boolean(bookingId),
    retry: false,
    staleTime: 10_000,
  });
}
