import type {
  AvailabilitySlot,
  AvailabilitySlotsParams,
  PortfolioItem,
  PortfolioQueryFilters,
  PublicReviewsPayload,
  ReviewsQueryFilters,
  Service,
} from '../types/catalog.types';
import { getApiCollection, getApiResource } from './client';

export function fetchServices(signal?: AbortSignal): Promise<Service[]> {
  return getApiCollection<Service>('/api/services', { signal });
}

export function fetchPortfolio(
  filters?: PortfolioQueryFilters,
  signal?: AbortSignal,
): Promise<PortfolioItem[]> {
  return getApiCollection<PortfolioItem>('/api/portfolio', {
    params: {
      category:
        filters?.category && filters.category !== 'All'
          ? filters.category
          : undefined,
      service_id: filters?.service_id,
    },
    signal,
  });
}

export function fetchReviews(
  filters?: ReviewsQueryFilters,
  signal?: AbortSignal,
): Promise<PublicReviewsPayload> {
  return getApiResource<PublicReviewsPayload>('/api/reviews', {
    params: { service_id: filters?.service_id },
    signal,
  });
}

export function fetchAvailabilitySlots(
  params: AvailabilitySlotsParams,
  signal?: AbortSignal,
): Promise<AvailabilitySlot[]> {
  return getApiCollection<AvailabilitySlot>('/api/availability/slots', {
    params: {
      date: params.date,
      service_id: params.service_id,
      addon_ids:
        params.addon_ids && params.addon_ids.length > 0
          ? params.addon_ids
          : undefined,
    },
    signal,
  });
}
