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
  preview_url: string | null;
  caption: string | null;
  created_at: string;
}

export interface DepositPaymentChannel {
  label: string;
  account_name: string | null;
  account_number: string;
}

export interface DepositPaymentInstructions {
  channels: DepositPaymentChannel[];
  qr_image_url: string | null;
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
  estimated_one_way_fare_centavos?: number | null;
  travel_fee_centavos: number;
  travel_fee_confirmed_at?: string | null;
  total_centavos: number;
  deposit_required_centavos: number;
  status: BookingStatus;
  hold_expires_at: string | null;
  cancellation_reason: string | null;
  deposit_payment?: DepositPaymentInstructions | null;
  addons: BookingAddonItem[];
  deposit_proofs: BookingDepositProof[];
  inspo_media: BookingInspoMedia[];
  created_at: string;
}
