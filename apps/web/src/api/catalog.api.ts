import type {
  AvailabilityCalendarParams,
  AvailabilityCalendarPayload,
  AvailabilitySlot,
  AvailabilitySlotsParams,
  Service,
} from '../shared/types/catalog.types';
import { getApiCollection, getApiResource } from './client';

export function fetchServices(signal?: AbortSignal): Promise<Service[]> {
  return getApiCollection<Service>('/api/services', { signal });
}

export function fetchAvailabilityCalendar(
  params: AvailabilityCalendarParams,
  signal?: AbortSignal,
): Promise<AvailabilityCalendarPayload> {
  return getApiResource<AvailabilityCalendarPayload>(
    '/api/availability/calendar',
    {
      params: {
        month: params.month,
        service_id: params.service_id,
        addon_ids:
          params.addon_ids && params.addon_ids.length > 0
            ? params.addon_ids
            : undefined,
      },
      signal,
    },
  );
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
