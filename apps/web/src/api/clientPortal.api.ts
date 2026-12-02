import axios from 'axios';
import type { AuthUser } from '../types/api.types';
import type {
  BookingDepositProof,
  BookingInspoMedia,
} from '../types/booking.types';
import type {
  AttachInspoPayload,
  ClientBooking,
  ClientBookingReview,
  ClientCancelPayload,
  ClientLoyaltyPayload,
  ClientReschedulePayload,
  CreateBookingPayload,
  PresignUploadRequest,
  PresignUploadResponse,
  SubmitDepositProofPayload,
  SubmitReviewPayload,
  UpdateProfilePayload,
} from '../types/client.types';
import {
  deleteApiResource,
  getApiCollection,
  getApiResource,
  patchApiResource,
  postApiResource,
  postApiVoid,
} from './client';

export function updateUserProfile(
  payload: UpdateProfilePayload,
): Promise<AuthUser> {
  return patchApiResource<AuthUser>('/api/user/profile', payload);
}

export function resendVerificationEmail(): Promise<void> {
  return postApiVoid('/api/email/verification-notification');
}

export function fetchClientBookings(
  signal?: AbortSignal,
): Promise<ClientBooking[]> {
  return getApiCollection<ClientBooking>('/api/bookings', { signal });
}

export function fetchClientBooking(
  bookingId: string,
  signal?: AbortSignal,
): Promise<ClientBooking> {
  return getApiResource<ClientBooking>(`/api/bookings/${bookingId}`, { signal });
}

export function createClientBooking(
  payload: CreateBookingPayload,
): Promise<ClientBooking> {
  return postApiResource<ClientBooking>('/api/bookings', payload);
}

export function rescheduleClientBooking(
  bookingId: string,
  payload: ClientReschedulePayload,
): Promise<ClientBooking> {
  return postApiResource<ClientBooking>(
    `/api/bookings/${bookingId}/reschedule`,
    payload,
  );
}

export function cancelClientBooking(
  bookingId: string,
  payload: ClientCancelPayload,
): Promise<ClientBooking> {
  return postApiResource<ClientBooking>(
    `/api/bookings/${bookingId}/cancel`,
    payload,
  );
}

export function presignDepositProof(
  bookingId: string,
  payload: PresignUploadRequest,
): Promise<PresignUploadResponse> {
  return postApiResource<PresignUploadResponse>(
    `/api/bookings/${bookingId}/deposit-proof/presign`,
    payload,
  );
}

export async function uploadFileToPresignedUrl(
  presign: PresignUploadResponse,
  file: File,
): Promise<void> {
  await axios.put(presign.upload_url, file, {
    headers: {
      'Content-Type': file.type,
      ...(presign.headers ?? {}),
    },
    withCredentials: false,
  });
}

export function submitDepositProof(
  bookingId: string,
  payload: SubmitDepositProofPayload,
): Promise<BookingDepositProof> {
  return postApiResource<BookingDepositProof>(
    `/api/bookings/${bookingId}/deposit-proof`,
    payload,
  );
}

export function fetchDepositProofViewUrl(
  bookingId: string,
): Promise<{ url: string }> {
  return getApiResource<{ url: string }>(
    `/api/bookings/${bookingId}/deposit-proof/url`,
  );
}

export function presignBookingInspo(
  bookingId: string,
  payload: PresignUploadRequest,
): Promise<PresignUploadResponse> {
  return postApiResource<PresignUploadResponse>(
    `/api/bookings/${bookingId}/inspo/presign`,
    payload,
  );
}

export function attachBookingInspo(
  bookingId: string,
  payload: AttachInspoPayload,
): Promise<BookingInspoMedia> {
  return postApiResource<BookingInspoMedia>(
    `/api/bookings/${bookingId}/inspo`,
    payload,
  );
}

export function deleteBookingInspo(
  bookingId: string,
  mediaId: string,
): Promise<void> {
  return deleteApiResource(`/api/bookings/${bookingId}/inspo/${mediaId}`);
}

export function submitBookingReview(
  bookingId: string,
  payload: SubmitReviewPayload,
): Promise<ClientBookingReview> {
  return postApiResource<ClientBookingReview>(
    `/api/bookings/${bookingId}/review`,
    payload,
  );
}

export function fetchClientLoyalty(
  signal?: AbortSignal,
): Promise<ClientLoyaltyPayload> {
  return getApiResource<ClientLoyaltyPayload>('/api/user/loyalty', { signal });
}
