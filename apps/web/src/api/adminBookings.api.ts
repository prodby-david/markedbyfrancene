import type {
  AdminBooking,
  AdminBookingFilters,
  AdminBookingsPageResponse,
  RescheduleBookingPayload,
} from '../shared/types/admin.types';
import {
  getApiPaginated,
  getApiResource,
  patchApiResource,
  postApiResource,
} from './client';

export function fetchAdminBookings(
  filters?: AdminBookingFilters,
  signal?: AbortSignal,
): Promise<AdminBookingsPageResponse> {
  return getApiPaginated<AdminBooking, AdminBookingsPageResponse['meta']>(
    '/api/admin/bookings',
    {
      params: {
        status:
          filters?.status && filters.status !== 'all'
            ? filters.status
            : undefined,
        search: filters?.search?.trim() || undefined,
        page: filters?.page,
        per_page: filters?.per_page,
      },
      signal,
    },
  );
}

export function fetchAdminBooking(
  bookingId: string,
  signal?: AbortSignal,
): Promise<AdminBooking> {
  return getApiResource<AdminBooking>(`/api/admin/bookings/${bookingId}`, {
    signal,
  });
}

export function approveBookingDeposit(bookingId: string): Promise<AdminBooking> {
  return postApiResource<AdminBooking>(
    `/api/admin/bookings/${bookingId}/deposit/approve`,
  );
}

export function requestBookingDepositReupload(
  bookingId: string,
  rejectionReason: string,
): Promise<AdminBooking> {
  return postApiResource<AdminBooking>(
    `/api/admin/bookings/${bookingId}/deposit/request-reupload`,
    { rejection_reason: rejectionReason },
  );
}

export function declineAdminBooking(
  bookingId: string,
  reason: string,
): Promise<AdminBooking> {
  return postApiResource<AdminBooking>(
    `/api/admin/bookings/${bookingId}/decline`,
    { reason },
  );
}

export function rescheduleAdminBooking(
  bookingId: string,
  payload: RescheduleBookingPayload,
): Promise<AdminBooking> {
  return postApiResource<AdminBooking>(
    `/api/admin/bookings/${bookingId}/reschedule`,
    payload,
  );
}

export function completeAdminBooking(bookingId: string): Promise<AdminBooking> {
  return postApiResource<AdminBooking>(
    `/api/admin/bookings/${bookingId}/complete`,
  );
}

export function markNoShowAdminBooking(bookingId: string): Promise<AdminBooking> {
  return postApiResource<AdminBooking>(
    `/api/admin/bookings/${bookingId}/no-show`,
  );
}

export function updateAdminBookingTravelFee(
  bookingId: string,
  travelFeeCentavos: number,
): Promise<AdminBooking> {
  return patchApiResource<AdminBooking>(
    `/api/admin/bookings/${bookingId}/travel-fee`,
    { travel_fee_centavos: travelFeeCentavos },
  );
}
