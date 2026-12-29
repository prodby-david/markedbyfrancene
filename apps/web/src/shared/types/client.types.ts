import type { ApiPaginatedResponse, PaginationMeta } from './api.types';
import type { BookingBase } from './booking.types';

export type ClientBookingStatusBucket = 'action' | 'upcoming' | 'past';

export interface ClientBookingFilters {
  status?: ClientBookingStatusBucket;
  page?: number;
  per_page?: number;
}

export interface ClientBookingPaginationMeta extends PaginationMeta {
  bucket_counts: Record<ClientBookingStatusBucket, number>;
}

export interface ClientBookingsPageResponse
  extends ApiPaginatedResponse<ClientBooking, ClientBookingPaginationMeta> {
  priority_booking: ClientBooking | null;
}

export type ClientBooking = BookingBase;

interface CreateBookingAddonInput {
  service_addon_id: string;
  quantity: number;
}

export interface CreateBookingPayload {
  service_id: string;
  addons: CreateBookingAddonInput[];
  service_address: string;
  start_at: string;
  client_notes: string | null;
  estimated_one_way_fare_centavos?: number | null;
}

export interface PresignUploadRequest {
  file_name: string;
  mime_type: string;
  file_size_bytes: number;
}

export interface PresignUploadResponse {
  upload_url: string;
  object_key: string;
  headers?: Record<string, string>;
}

export interface SubmitDepositProofPayload {
  object_key: string;
  payment_reference: string;
  amount_centavos?: number;
}

export interface AttachInspoPayload {
  object_key: string;
  caption: string | null;
}

export interface ClientCancelPayload {
  reason: string | null;
}

export interface UpdateProfilePayload {
  name: string;
  phone: string;
}
