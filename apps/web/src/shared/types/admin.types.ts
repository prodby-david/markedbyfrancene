import type { ApiPaginatedResponse, PaginationMeta } from './api.types';
import type { BookingBase, BookingStatus } from './booking.types';
import type { ServiceCategory } from './catalog.types';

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
  page?: number;
  per_page?: number;
}

export interface AdminBookingsMeta extends PaginationMeta {
  status_counts: Partial<Record<BookingStatus, number>> & { all: number };
}

export type AdminBookingsPageResponse = ApiPaginatedResponse<
  AdminBooking,
  AdminBookingsMeta
>;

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

export interface DeleteOverrideResult {
  conflicts: ScheduleConflictBooking[];
}

export interface UpsertServicePayload {
  name: string;
  category: ServiceCategory;
  description: string;
  duration_minutes: number;
  base_price_centavos: number;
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

export interface RescheduleBookingPayload {
  date: string;
  start_time: string;
}
