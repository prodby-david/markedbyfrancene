import type { AdminBookingFilters } from '../shared/types/admin.types';
import type {
  AvailabilityCalendarParams,
  AvailabilitySlotsParams,
} from '../shared/types/catalog.types';
import type { ClientBookingFilters } from '../shared/types/client.types';

export const catalogQueryKeys = {
  services: ['catalog', 'services'] as const,
  availabilityPrefix: ['availability'] as const,
  availabilityCalendar: (params: AvailabilityCalendarParams) =>
    ['availability', 'calendar', params] as const,
  availabilitySlots: (params: AvailabilitySlotsParams) =>
    ['availability', 'slots', params] as const,
};

export const adminQueryKeys = {
  root: ['admin'] as const,
  bookingsPrefix: ['admin', 'bookings'] as const,
  bookings: (filters?: AdminBookingFilters) =>
    ['admin', 'bookings', filters ?? {}] as const,
  bookingDetailPrefix: ['admin', 'booking'] as const,
  bookingDetail: (bookingId: string) =>
    ['admin', 'booking', bookingId] as const,
  services: ['admin', 'services'] as const,
  addons: ['admin', 'addons'] as const,
  schedule: ['admin', 'schedule'] as const,
};

export const authQueryKeys = {
  user: ['auth', 'user'] as const,
};

export const clientQueryKeys = {
  root: ['client'] as const,
  bookingsPrefix: ['client', 'bookings'] as const,
  bookings: (filters?: ClientBookingFilters) =>
    ['client', 'bookings', filters ?? {}] as const,
  bookingDetail: (bookingId: string) =>
    ['client', 'booking', bookingId] as const,
};
