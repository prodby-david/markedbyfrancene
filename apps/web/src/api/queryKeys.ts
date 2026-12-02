import type { AdminBookingFilters } from '../types/admin.types';
import type {
  AvailabilitySlotsParams,
  PortfolioQueryFilters,
  ReviewsQueryFilters,
} from '../types/catalog.types';
import type { ClientBookingStatusBucket } from '../types/client.types';

export const catalogQueryKeys = {
  services: ['catalog', 'services'] as const,
  portfolioPrefix: ['portfolio'] as const,
  portfolio: (filters?: PortfolioQueryFilters) =>
    ['portfolio', filters ?? {}] as const,
  reviewsPrefix: ['reviews'] as const,
  reviews: (filters?: ReviewsQueryFilters) =>
    ['reviews', filters ?? {}] as const,
  availabilityPrefix: ['availability'] as const,
  availabilitySlots: (params: AvailabilitySlotsParams) =>
    ['availability', 'slots', params] as const,
};

export const adminQueryKeys = {
  root: ['admin'] as const,
  bookingsPrefix: ['admin', 'bookings'] as const,
  bookings: (filters?: AdminBookingFilters) =>
    ['admin', 'bookings', filters ?? {}] as const,
  services: ['admin', 'services'] as const,
  schedule: ['admin', 'schedule'] as const,
  portfolio: ['admin', 'portfolio'] as const,
  reviews: ['admin', 'reviews'] as const,
  loyalty: ['admin', 'loyalty'] as const,
};

export const authQueryKeys = {
  user: ['auth', 'user'] as const,
};

export const clientQueryKeys = {
  root: ['client'] as const,
  bookingsPrefix: ['client', 'bookings'] as const,
  bookings: (bucket?: ClientBookingStatusBucket) =>
    ['client', 'bookings', bucket ?? 'all'] as const,
  bookingDetail: (bookingId: string) =>
    ['client', 'booking', bookingId] as const,
  loyalty: ['client', 'loyalty'] as const,
};
