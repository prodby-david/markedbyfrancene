import { useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { isApiErrorStatus } from '../../../api/errors';
import { catalogQueryKeys } from '../../../api/queryKeys';
import { useAvailabilityCalendar } from '../../../hooks/useAvailabilityCalendar';
import { useAvailabilitySlotsQuery } from '../../../hooks/useAvailabilitySlotsQuery';
import { useServicesQuery } from '../../../hooks/useServicesQuery';
import { notifyApiError, notifyError } from '../../../lib/toast';
import type { Service, ServiceAddon } from '../../../types/catalog.types';
import { clientBookingSteps } from '../data/clientNavigation';
import type {
  BookingPriceEstimate,
  ClientBookingStepKey,
} from '../types/clientFeature.types';
import { useClientBookingMutations } from './useClientBookings';
import { useClientLoyaltyQuery } from './useClientLoyalty';

export function useClientBookingBuilder() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const initialServiceSlug = searchParams.get('service');

  const {
    data: allServices = [],
    isLoading: servicesLoading,
    isError: servicesError,
    refetch: refetchServices,
  } = useServicesQuery();
  const { data: loyalty } = useClientLoyaltyQuery();
  const { createBookingMutation } = useClientBookingMutations();

  const activeServices = useMemo(
    () => allServices.filter((service) => service.is_active),
    [allServices],
  );

  const [stepIndex, setStepIndex] = useState(0);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    null,
  );
  const [addonQuantities, setAddonQuantities] = useState<Record<string, number>>(
    {},
  );
  const [serviceAddress, setServiceAddress] = useState('');
  const [selectedSlotUtc, setSelectedSlotUtc] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [clientNotes, setClientNotes] = useState('');

  const calendar = useAvailabilityCalendar();

  const effectiveService = useMemo<Service | null>(() => {
    if (selectedServiceId !== null) {
      return (
        activeServices.find((service) => service.id === selectedServiceId) ??
        activeServices[0] ??
        null
      );
    }
    if (initialServiceSlug) {
      const slugMatch = activeServices.find(
        (service) => service.slug === initialServiceSlug,
      );
      if (slugMatch) {
        return slugMatch;
      }
    }
    return activeServices[0] ?? null;
  }, [activeServices, initialServiceSlug, selectedServiceId]);

  const availableAddons = useMemo<ServiceAddon[]>(
    () =>
      effectiveService
        ? effectiveService.addons.filter((addon) => addon.is_active)
        : [],
    [effectiveService],
  );

  const selectedAddonIds = useMemo(
    () =>
      availableAddons
        .filter((addon) => (addonQuantities[addon.id] ?? 0) > 0)
        .map((addon) => addon.id),
    [addonQuantities, availableAddons],
  );

  const slotsParams =
    effectiveService && calendar.selectedIsoDate
      ? {
          date: calendar.selectedIsoDate,
          service_id: effectiveService.id,
          addon_ids: selectedAddonIds,
        }
      : null;

  const {
    data: slots = [],
    isLoading: slotsLoading,
    isError: slotsError,
    refetch: refetchSlots,
  } = useAvailabilitySlotsQuery(slotsParams);

  const estimate = useMemo<BookingPriceEstimate>(() => {
    if (!effectiveService) {
      return {
        baseCentavos: 0,
        addonsCentavos: 0,
        estimatedTotalCentavos: 0,
        requiredDepositCentavos: 0,
        totalDurationMinutes: 0,
      };
    }

    let addonsCentavos = 0;
    let extraMinutes = 0;
    for (const addon of availableAddons) {
      const qty = addonQuantities[addon.id] ?? 0;
      if (qty > 0) {
        addonsCentavos += addon.price_centavos * qty;
        extraMinutes += addon.extra_minutes * qty;
      }
    }

    const estimatedTotalCentavos =
      effectiveService.base_price_centavos + addonsCentavos;

    return {
      baseCentavos: effectiveService.base_price_centavos,
      addonsCentavos,
      estimatedTotalCentavos,
      requiredDepositCentavos: effectiveService.deposit_centavos,
      totalDurationMinutes: effectiveService.duration_minutes + extraMinutes,
    };
  }, [addonQuantities, availableAddons, effectiveService]);

  const currentStepKey: ClientBookingStepKey = clientBookingSteps[stepIndex].key;

  const selectService = (service: Service) => {
    setSelectedServiceId(service.id);
    setAddonQuantities({});
    setSelectedSlotUtc(null);
  };

  const setAddonQuantity = (addonId: string, quantity: number) => {
    setSelectedSlotUtc(null);
    setAddonQuantities((prev) => ({
      ...prev,
      [addonId]: Math.max(0, quantity),
    }));
  };

  const handleSelectDate = (isoDate: string) => {
    calendar.setSelectedIsoDate(isoDate);
    setSelectedSlotUtc(null);
  };

  const canAdvance = useMemo(() => {
    if (currentStepKey === 'service') {
      return Boolean(effectiveService);
    }
    if (currentStepKey === 'addons') {
      return serviceAddress.trim().length >= 8;
    }
    if (currentStepKey === 'schedule') {
      return Boolean(calendar.selectedIsoDate && selectedSlotUtc);
    }
    return Boolean(effectiveService && calendar.selectedIsoDate && selectedSlotUtc);
  }, [
    calendar.selectedIsoDate,
    currentStepKey,
    effectiveService,
    selectedSlotUtc,
    serviceAddress,
  ]);

  const goNextStep = () => {
    if (!canAdvance) {
      if (currentStepKey === 'addons') {
        notifyError(
          'Service address needed',
          'Enter the complete home, hotel, or event preparation address.',
        );
      } else if (currentStepKey === 'schedule') {
        notifyError(
          'Select a date and open time',
          'Pick an available Asia/Manila slot before reviewing.',
        );
      }
      return;
    }
    setStepIndex((prev) => Math.min(clientBookingSteps.length - 1, prev + 1));
  };

  const goPreviousStep = () => {
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const goToStep = (targetIndex: number) => {
    if (targetIndex <= stepIndex) {
      setStepIndex(targetIndex);
    }
  };

  const submitBooking = async () => {
    if (!effectiveService || !selectedSlotUtc) {
      return;
    }
    const addons = availableAddons
      .map((addon) => ({
        service_addon_id: addon.id,
        quantity: addonQuantities[addon.id] ?? 0,
      }))
      .filter((item) => item.quantity > 0);

    try {
      const created = await createBookingMutation.mutateAsync({
        service_id: effectiveService.id,
        addons,
        service_address: serviceAddress.trim(),
        start_at: selectedSlotUtc,
        client_notes: clientNotes.trim() || null,
        coupon_code: couponCode.trim().toUpperCase() || null,
      });
      void navigate(`/bookings/${created.id}`);
    } catch (error) {
      if (isApiErrorStatus(error, 409)) {
        setSelectedSlotUtc(null);
        setStepIndex(2);
        await queryClient.invalidateQueries({
          queryKey: catalogQueryKeys.availabilityPrefix,
        });
        notifyError(
          'Time slot just taken',
          'Pick another open time from the refreshed Asia/Manila schedule.',
        );
        return;
      }
      notifyApiError(
        'Unable to create booking hold',
        error,
        'Please review your selections and try again.',
      );
    }
  };

  return {
    activeServices,
    servicesLoading,
    servicesError,
    refetchServices,
    stepIndex,
    currentStepKey,
    goNextStep,
    goPreviousStep,
    goToStep,
    canAdvance,
    effectiveService,
    selectService,
    availableAddons,
    addonQuantities,
    setAddonQuantity,
    serviceAddress,
    setServiceAddress,
    calendar,
    handleSelectDate,
    slots,
    slotsLoading,
    slotsError,
    refetchSlots,
    selectedSlotUtc,
    setSelectedSlotUtc,
    estimate,
    couponCode,
    setCouponCode,
    clientNotes,
    setClientNotes,
    activeCoupon: loyalty?.active_coupon ?? null,
    isSubmitting: createBookingMutation.isPending,
    submitBooking,
  };
}
