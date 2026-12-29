import axios from 'axios';
import type { AuthUser } from '../shared/types/api.types';
import type {
  BookingDepositProof,
  BookingInspoMedia,
} from '../shared/types/booking.types';
import type {
  AttachInspoPayload,
  ClientBooking,
  ClientBookingFilters,
  ClientBookingsPageResponse,
  ClientCancelPayload,
  CreateBookingPayload,
  PresignUploadRequest,
  PresignUploadResponse,
  SubmitDepositProofPayload,
  UpdateProfilePayload,
} from '../shared/types/client.types';
import {
  deleteApiResource,
  getApiPaginated,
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
  filters?: ClientBookingFilters,
  signal?: AbortSignal,
): Promise<ClientBookingsPageResponse> {
  return getApiPaginated<
    ClientBooking,
    ClientBookingsPageResponse['meta']
  >('/api/bookings', {
    params: {
      status: filters?.status,
      page: filters?.page,
      per_page: filters?.per_page,
    },
    signal,
  }) as Promise<ClientBookingsPageResponse>;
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

const BLOCKED_UPLOAD_HEADERS = new Set([
  'host',
  'content-length',
  'connection',
  'origin',
]);

function normalizePresignedHeaders(
  rawHeaders: Record<string, string | string[]> | undefined,
  contentType: string,
): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': contentType,
  };

  if (!rawHeaders) {
    return headers;
  }

  for (const [key, value] of Object.entries(rawHeaders)) {
    if (BLOCKED_UPLOAD_HEADERS.has(key.toLowerCase())) {
      continue;
    }
    const normalized = Array.isArray(value) ? (value[0] ?? '') : value;
    if (normalized) {
      headers[key] = normalized;
    }
  }

  return headers;
}

export async function uploadFileToPresignedUrl(
  presign: PresignUploadResponse,
  file: File,
): Promise<void> {
  await axios.put(presign.upload_url, file, {
    headers: normalizePresignedHeaders(presign.headers, file.type),
    withCredentials: false,
    withXSRFToken: false,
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
