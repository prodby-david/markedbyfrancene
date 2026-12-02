import { useCallback, useMemo, useState } from 'react';
import { useAvailabilityCalendar } from '../../../hooks/useAvailabilityCalendar';
import { useAvailabilitySlotsQuery } from '../../../hooks/useAvailabilitySlotsQuery';
import { useServicesQuery } from '../../../hooks/useServicesQuery';
import { parseUuid } from '../../../lib/validation';

export function useAvailabilityChecker() {
  const {
    data: services = [],
    isLoading: servicesLoading,
    isError: servicesError,
    refetch: refetchServicesQuery,
  } = useServicesQuery();

  const calendar = useAvailabilityCalendar();
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    null,
  );

  const activeServices = useMemo(
    () => services.filter((service) => service.is_active),
    [services],
  );

  const effectiveService =
    activeServices.find((service) => service.id === selectedServiceId) ??
    activeServices[0] ??
    null;

  const slotsParams =
    effectiveService && calendar.selectedIsoDate
      ? {
          date: calendar.selectedIsoDate,
          service_id: effectiveService.id,
        }
      : null;

  const {
    data: slots = [],
    isLoading: slotsLoading,
    isError: slotsError,
    refetch: refetchSlotsQuery,
  } = useAvailabilitySlotsQuery(slotsParams);

  const selectService = useCallback((rawValue: string) => {
    setSelectedServiceId(parseUuid(rawValue));
  }, []);

  const refetchServices = useCallback(() => {
    void refetchServicesQuery();
  }, [refetchServicesQuery]);

  const refetchSlots = useCallback(() => {
    void refetchSlotsQuery();
  }, [refetchSlotsQuery]);

  return {
    ...calendar,
    activeServices,
    effectiveService,
    servicesLoading,
    servicesError,
    refetchServices,
    selectService,
    slots,
    slotsLoading,
    slotsError,
    refetchSlots,
  };
}
