import type {
  BookingBase,
  LoyaltyCoupon,
  LoyaltyPolicy,
} from './booking.types';

export type ClientBookingStatusBucket = 'action' | 'upcoming' | 'past';

export interface ClientBookingReview {
  id: string;
  booking_id: string;
  rating: number;
  comment: string;
  is_published: boolean;
  created_at: string;
}

export interface ClientBooking extends BookingBase {
  discount_centavos?: number;
  max_reschedules?: number;
  review?: ClientBookingReview | null;
}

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
  coupon_code: string | null;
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
  mime_type: string;
  file_size_bytes: number;
  payment_reference: string;
  amount_centavos?: number;
}

export interface AttachInspoPayload {
  object_key: string;
  mime_type: string;
  file_size_bytes: number;
  caption: string | null;
}

export interface ClientReschedulePayload {
  start_at: string;
}

export interface ClientCancelPayload {
  reason: string | null;
}

export interface SubmitReviewPayload {
  rating: number;
  comment: string;
}

export interface UpdateProfilePayload {
  name: string;
  phone: string;
}

export interface ClientLoyaltyPayload {
  policy: LoyaltyPolicy;
  completed_bookings_count: number;
  next_milestone_at: number;
  remaining_to_next_reward: number;
  active_coupon: LoyaltyCoupon | null;
  coupons: LoyaltyCoupon[];
}
