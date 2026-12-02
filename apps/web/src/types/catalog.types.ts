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

export interface PortfolioItem {
  id: string;
  service_id: string | null;
  service_name: string | null;
  title: string;
  category: ServiceCategory;
  caption: string | null;
  public_url: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface VerifiedReview {
  id: string;
  booking_id: string;
  service_id: string;
  service_name: string;
  reviewer_name: string;
  rating: number;
  comment: string;
  is_published: boolean;
  created_at: string;
}

export interface ReviewsSummary {
  average_rating: number;
  total_count: number;
}

export interface PublicReviewsPayload {
  summary: ReviewsSummary;
  reviews: VerifiedReview[];
}

export interface PortfolioQueryFilters {
  category?: ServiceCategory | 'All';
  service_id?: string;
}

export interface ReviewsQueryFilters {
  service_id?: string;
}

export interface AvailabilitySlot {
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
}
