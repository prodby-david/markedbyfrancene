export type ServiceCategory =
  | 'Bridal'
  | 'Debut'
  | 'Soft Glam'
  | 'Editorial';

export interface ServiceAddon {
  id: string;
  service_id: string | null;
  name: string;
  description: string | null;
  price_centavos: number;
  extra_minutes: number;
  max_quantity: number;
  is_active: boolean;
}

export interface Service {
  id: string;
  name: string;
  slug: string;
  category: ServiceCategory;
  description: string;
  duration_minutes: number;
  base_price_centavos: number;
  deposit_centavos: number;
  is_active: boolean;
  sort_order: number;
  addons: ServiceAddon[];
}

export type AvailabilityDayStatus =
  | 'open'
  | 'booked'
  | 'closed'
  | 'outside_horizon';

export interface AvailabilityCalendarDay {
  date: string;
  status: AvailabilityDayStatus;
  open_slots_count: number;
}

export interface AvailabilityCalendarPayload {
  month: string;
  timezone: string;
  days: AvailabilityCalendarDay[];
}

export interface AvailabilityCalendarParams {
  month: string;
  service_id: string;
  addon_ids?: string[];
}

export interface AvailabilitySlot {
  start_time?: string;
  start_at_manila: string;
  start_at_utc: string;
  end_at_manila?: string;
  end_at_utc?: string;
}

export interface AvailabilitySlotsParams {
  date: string;
  service_id: string;
  addon_ids?: string[];
}

export interface AvailabilityDayCell {
  isoDate: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isSelectable: boolean;
  status: AvailabilityDayStatus;
  openSlotsCount: number;
}
