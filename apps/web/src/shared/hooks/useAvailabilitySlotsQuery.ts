import { useQuery } from '@tanstack/react-query';
import { fetchAvailabilitySlots } from '../../api/catalog.api';
import { catalogQueryKeys } from '../../api/queryKeys';
import type { AvailabilitySlotsParams } from '../types/catalog.types';

export function useAvailabilitySlotsQuery(
  params: AvailabilitySlotsParams | null,
) {
  return useQuery({
    queryKey: catalogQueryKeys.availabilitySlots(
      params ?? { date: '', service_id: '' },
    ),
    queryFn: ({ signal }) =>
      params ? fetchAvailabilitySlots(params, signal) : Promise.resolve([]),
    enabled: Boolean(params && params.date && params.service_id),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}
