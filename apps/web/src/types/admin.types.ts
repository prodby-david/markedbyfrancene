import type {
  BookingBase,
  BookingStatus,
  LoyaltyCoupon,
  LoyaltyPolicy,
} from './booking.types';
import type { ServiceCategory, VerifiedReview } from './catalog.types';

export interface AdminBooking extends BookingBase {
  client_name: string;
  client_email: string;
  client_phone: string;
  occupied_start_at: string;
  occupied_end_at: string;
}

export interface AdminBookingFilters {
  status?: BookingStatus | 'all';
  search?: string;
}

export interface AvailabilityRule {
  id: string;
  day_of_week: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

export type AvailabilityRuleInput = Omit<AvailabilityRule, 'id'> & {
  id?: string;
};

export interface AvailabilityOverride {
  id: string;
  date: string;
  is_closed: boolean;
  start_time: string | null;
  end_time: string | null;
  reason: string | null;
}

export interface ScheduleConflictBooking {
  id: string;
  reference_code: string;
  client_name: string;
  service_name_snapshot: string;
  start_at: string;
  status: BookingStatus;
}

export interface AdminSchedulePayload {
  rules: AvailabilityRule[];
  overrides: AvailabilityOverride[];
}

export interface SaveOverrideResult {
  override: AvailabilityOverride;
  conflicts: ScheduleConflictBooking[];
}

export interface SaveRulesResult {
  rules: AvailabilityRule[];
  conflicts: ScheduleConflictBooking[];
}

export interface AdminReview extends VerifiedReview {
  booking_reference: string;
  moderated_at: string | null;
}

export interface UpsertServicePayload {
  name: string;
  category: ServiceCategory;
  description: string;
  duration_minutes: number;
  base_price_centavos: number;
  deposit_centavos: number;
  is_active: boolean;
}

export interface UpsertAddonPayload {
  service_id: string | null;
  name: string;
  description: string | null;
  price_centavos: number;
  extra_minutes: number;
  max_quantity: number;
  is_active: boolean;
}

export interface UpsertAvailabilityOverridePayload {
  date: string;
  is_closed: boolean;
  start_time: string | null;
  end_time: string | null;
  reason: string | null;
}

export interface UpsertPortfolioItemPayload {
  service_id: string | null;
  title: string;
  category: ServiceCategory;
  caption: string | null;
  public_url: string;
  is_published: boolean;
}

export interface RescheduleBookingPayload {
  date: string;
  start_time: string;
}

export interface ClientLoyaltySummary {
  client_email: string;
  client_name: string;
  client_phone: string;
  completed_bookings_count: number;
  next_milestone_at: number;
  remaining_to_next_reward: number;
  earned_milestones_count: number;
  issued_coupons_count: number;
  unclaimed_rewards_count: number;
  active_coupon: LoyaltyCoupon | null;
  last_completed_at: string | null;
}

export interface AdminLoyaltyPayload {
  policy: LoyaltyPolicy;
  clients: ClientLoyaltySummary[];
  coupons: LoyaltyCoupon[];
}

export interface IssueLoyaltyCouponPayload {
  client_email: string;
  client_name: string;
  client_phone: string;
  milestone_number?: number;
}

export interface CompleteBookingResult {
  booking: AdminBooking;
  issued_coupon: LoyaltyCoupon | null;
}
