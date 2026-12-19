import { useQuery } from '@tanstack/react-query';
import { fetchAvailabilityCalendar } from '../../api/catalog.api';
import { catalogQueryKeys } from '../../api/queryKeys';
import type { AvailabilityCalendarParams } from '../types/catalog.types';

export function useAvailabilityCalendarQuery(
  params: AvailabilityCalendarParams | null,
) {
  return useQuery({
    queryKey: catalogQueryKeys.availabilityCalendar(
      params ?? { month: '', service_id: '' },
    ),
    queryFn: ({ signal }) =>
      params
        ? fetchAvailabilityCalendar(params, signal)
        : Promise.resolve(null),
    enabled: Boolean(params && params.month && params.service_id),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}
