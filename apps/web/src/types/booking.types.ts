export type BookingStatus =
  | 'pending_deposit'
  | 'pending_verification'
  | 'confirmed'
  | 'completed'
  | 'cancelled_by_client'
  | 'declined_by_admin'
  | 'expired'
  | 'no_show';

type DepositProofStatus = 'pending' | 'approved' | 'rejected';

interface BookingAddonItem {
  id: string;
  service_addon_id: string;
  name_snapshot: string;
  quantity: number;
  unit_price_centavos: number;
  extra_minutes_per_unit: number;
  line_total_centavos: number;
}

export interface BookingDepositProof {
  id: string;
  booking_id: string;
  object_key: string;
  preview_url: string | null;
  mime_type: string;
  file_size_bytes: number;
  payment_reference: string | null;
  amount_centavos: number | null;
  status: DepositProofStatus;
  rejection_reason: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface BookingInspoMedia {
  id: string;
  booking_id: string;
  object_key: string;
  preview_url: string | null;
  caption: string | null;
  created_at: string;
}

export interface BookingBase {
  id: string;
  reference_code: string;
  service_id: string;
  service_name_snapshot: string;
  service_address: string;
  client_notes: string | null;
  start_at: string;
  end_at: string;
  total_duration_minutes: number;
  base_price_centavos: number;
  addons_total_centavos: number;
  travel_fee_centavos: number;
  total_centavos: number;
  deposit_required_centavos: number;
  status: BookingStatus;
  hold_expires_at: string | null;
  reschedule_count: number;
  cancellation_reason: string | null;
  addons: BookingAddonItem[];
  deposit_proofs: BookingDepositProof[];
  inspo_media: BookingInspoMedia[];
  created_at: string;
}

export type CouponDiscountType = 'fixed_centavos' | 'percentage';

export type LoyaltyCouponStatus = 'active' | 'redeemed' | 'expired' | 'revoked';

export interface LoyaltyPolicy {
  is_active: boolean;
  required_completed_bookings: number;
  repeats_every_milestone: boolean;
  discount_type: CouponDiscountType;
  discount_amount_centavos: number;
  discount_percentage: number;
  validity_days: number;
  code_prefix: string;
  auto_issue_on_completion: boolean;
}

export interface LoyaltyCoupon {
  id: string;
  code: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  milestone_number: number;
  discount_type: CouponDiscountType;
  discount_amount_centavos: number | null;
  discount_percentage: number | null;
  status: LoyaltyCouponStatus;
  issued_at: string;
  expires_at: string;
  redeemed_at: string | null;
  redeemed_booking_reference: string | null;
  revoked_reason: string | null;
}
