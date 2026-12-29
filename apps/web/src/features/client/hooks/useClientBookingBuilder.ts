import { useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { catalogQueryKeys, clientQueryKeys } from '../../../api/queryKeys';
import { useAvailabilityCalendar } from '../../../shared/hooks/useAvailabilityCalendar';
import { useAvailabilitySlotsQuery } from '../../../shared/hooks/useAvailabilitySlotsQuery';
import { useServicesQuery } from '../../../shared/hooks/useServicesQuery';
import { parsePesosToCentavos } from '../../../shared/lib/currency';
import { formatManilaIsoDate, isValidIsoDate } from '../../../shared/lib/datetime';
import { notifyError } from '../../../shared/lib/toast';
import type { Service, ServiceAddon } from '../../../shared/types/catalog.types';
import type { ClientBooking } from '../../../shared/types/client.types';
import { clientBookingSteps } from '../constants/clientNavigation';
import type { ClientBookingStepKey } from '../types/clientBookWizard.types';
import {
  calculateBookingEstimate,
  canAdvanceBookingStep,
} from '../utils/bookingEstimate';
import {
  expandSelectedAddonIds,
  findActiveCheckoutHold,
  getBookingStepBlockMessage,
  resolveEffectiveService,
} from '../utils/clientBookingBuilder';
import { useClientBookingSubmission } from './useClientBookingSubmission';
import { useClientBookingsQuery } from './useClientBookingsQuery';

export function useClientBookingBuilder() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const initialServiceSlug = searchParams.get('service');
  const initialDateParam = searchParams.get('date');
  const initialSlotParam = searchParams.get('slot');
  const initialDate = isValidIsoDate(initialDateParam)
    ? initialDateParam
    : null;

  const {
    data: allServices = [],
    isLoading: servicesLoading,
    isError: servicesError,
    refetch: refetchServices,
  } = useServicesQuery();

  const { data: bookingsPage } = useClientBookingsQuery({
    status: 'action',
    page: 1,
    per_page: 50,
  });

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
  const [oneWayFareInput, setOneWayFareInput] = useState('');
  const [selectedSlotUtc, setSelectedSlotUtc] = useState<string | null>(() =>
    initialDate && initialSlotParam ? initialSlotParam : null,
  );
  const [clientNotes, setClientNotes] = useState('');
  const [checkoutHoldBooking, setCheckoutHoldBooking] =
    useState<ClientBooking | null>(null);
  const [dismissedHoldId, setDismissedHoldId] = useState<string | null>(null);

  const resumedHoldBooking = useMemo(
    () => findActiveCheckoutHold(bookingsPage?.data ?? []),
    [bookingsPage?.data],
  );

  const activeCheckoutBooking = useMemo(() => {
    if (
      checkoutHoldBooking &&
      checkoutHoldBooking.id !== dismissedHoldId &&
      checkoutHoldBooking.status === 'pending_deposit'
    ) {
      return (
        bookingsPage?.data.find((b) => b.id === checkoutHoldBooking.id) ??
        checkoutHoldBooking
      );
    }
    if (resumedHoldBooking && resumedHoldBooking.id !== dismissedHoldId) {
      return resumedHoldBooking;
    }
    return null;
  }, [bookingsPage?.data, checkoutHoldBooking, dismissedHoldId, resumedHoldBooking]);

  const effectiveStepIndex = activeCheckoutBooking
    ? clientBookingSteps.length - 1
    : stepIndex;

  const estimatedOneWayFareCentavos = useMemo(
    () => parsePesosToCentavos(oneWayFareInput, { maxCentavos: 5_000_000 }),
    [oneWayFareInput],
  );
  const hasInvalidFareInput =
    oneWayFareInput.trim().length > 0 && estimatedOneWayFareCentavos === null;
  const fareInputError = hasInvalidFareInput
    ? 'Enter a valid one-way fare up to ₱50,000 (or leave blank).'
    : undefined;

  const effectiveService = useMemo<Service | null>(
    () =>
      resolveEffectiveService(
        activeServices,
        selectedServiceId,
        initialServiceSlug,
      ),
    [activeServices, initialServiceSlug, selectedServiceId],
  );

  const availableAddons = useMemo<ServiceAddon[]>(
    () =>
      effectiveService
        ? effectiveService.addons.filter((addon) => addon.is_active)
        : [],
    [effectiveService],
  );

  const selectedAddonIds = useMemo(
    () => expandSelectedAddonIds(availableAddons, addonQuantities),
    [addonQuantities, availableAddons],
  );

  const calendar = useAvailabilityCalendar({
    serviceId: effectiveService?.id ?? null,
    addonIds: selectedAddonIds,
    enabled: !activeCheckoutBooking,
    initialIsoDate: initialDate,
  });

  const slotsParams =
    !activeCheckoutBooking && effectiveService && calendar.selectedIsoDate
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

  const isSelectedSlotStillOpen =
    Boolean(selectedSlotUtc) &&
    !slotsLoading &&
    !slotsError &&
    slots.some((slot) => slot.start_at_utc === selectedSlotUtc);

  const effectiveSelectedSlotUtc =
    calendar.selectedIsoDate && isSelectedSlotStillOpen
      ? selectedSlotUtc
      : null;

  const estimate = useMemo(
    () =>
      calculateBookingEstimate(
        effectiveService,
        availableAddons,
        addonQuantities,
        estimatedOneWayFareCentavos,
      ),
    [
      addonQuantities,
      availableAddons,
      effectiveService,
      estimatedOneWayFareCentavos,
    ],
  );

  const currentStepKey: ClientBookingStepKey =
    clientBookingSteps[effectiveStepIndex].key;

  const selectService = (service: Service) => {
    setSelectedServiceId(service.id);
    setAddonQuantities({});
    setSelectedSlotUtc(null);
  };

  const setAddonQuantity = (addonId: string, quantity: number) => {
    setAddonQuantities((prev) => ({
      ...prev,
      [addonId]: Math.max(0, quantity),
    }));
    setSelectedSlotUtc(null);
  };

  const handleSelectDate = (isoDate: string) => {
    if (isoDate < formatManilaIsoDate(new Date())) {
      return;
    }
    calendar.setSelectedIsoDate(isoDate);
    setSelectedSlotUtc(null);
  };

  const canAdvance = useMemo(
    () =>
      canAdvanceBookingStep(currentStepKey, {
        hasService: Boolean(effectiveService),
        serviceAddress,
        hasInvalidFareInput,
        selectedDate: calendar.selectedIsoDate,
        selectedSlotUtc: effectiveSelectedSlotUtc,
      }),
    [
      calendar.selectedIsoDate,
      currentStepKey,
      effectiveSelectedSlotUtc,
      effectiveService,
      hasInvalidFareInput,
      serviceAddress,
    ],
  );

  const goNextStep = () => {
    if (activeCheckoutBooking) {
      return;
    }
    if (!canAdvance) {
      const blocked = getBookingStepBlockMessage(currentStepKey, {
        hasInvalidFareInput,
      });
      if (blocked) {
        notifyError(blocked.title, blocked.description);
      }
      return;
    }
    setStepIndex((prev) => Math.min(clientBookingSteps.length - 2, prev + 1));
  };

  const goPreviousStep = () => {
    if (activeCheckoutBooking) {
      return;
    }
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const goToStep = (targetIndex: number) => {
    if (activeCheckoutBooking) {
      return;
    }
    if (targetIndex <= stepIndex) {
      setStepIndex(targetIndex);
    }
  };

  const resetCheckoutToSchedule = () => {
    if (activeCheckoutBooking) {
      setDismissedHoldId(activeCheckoutBooking.id);
    }
    setCheckoutHoldBooking(null);
    setSelectedSlotUtc(null);
    setStepIndex(2);
    void queryClient.invalidateQueries({
      queryKey: clientQueryKeys.bookingsPrefix,
    });
    void queryClient.invalidateQueries({
      queryKey: catalogQueryKeys.availabilityPrefix,
    });
  };

  const submission = useClientBookingSubmission({
    effectiveService,
    availableAddons,
    addonQuantities,
    serviceAddress,
    selectedSlotUtc: effectiveSelectedSlotUtc,
    clientNotes,
    estimatedOneWayFareCentavos,
    onHoldCreated: (booking) => {
      setDismissedHoldId(null);
      setCheckoutHoldBooking(booking);
      setStepIndex(clientBookingSteps.length - 1);
    },
    onActiveHoldConflict: () => {
      setDismissedHoldId(null);
      setStepIndex(clientBookingSteps.length - 1);
    },
    onSlotConflict: () => {
      setSelectedSlotUtc(null);
      setStepIndex(2);
    },
    onHoldCancelledOrExpired: resetCheckoutToSchedule,
  });

  return {
    activeServices,
    servicesLoading,
    servicesError,
    refetchServices,
    stepIndex: effectiveStepIndex,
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
    oneWayFareInput,
    setOneWayFareInput,
    fareInputError,
    estimatedOneWayFareCentavos,
    calendar,
    handleSelectDate,
    slots,
    slotsLoading,
    slotsError,
    refetchSlots,
    selectedSlotUtc: effectiveSelectedSlotUtc,
    setSelectedSlotUtc,
    estimate,
    clientNotes,
    setClientNotes,
    activeCheckoutBooking,
    isCreatingHold: submission.isCreatingHold,
    isSubmittingDeposit: submission.isSubmittingDeposit,
    isCancellingHold: submission.isCancellingHold,
    createHoldForPayment: submission.createHoldForPayment,
    submitCheckoutDeposit: submission.submitCheckoutDeposit,
    cancelCheckoutHold: submission.cancelCheckoutHold,
    resetCheckoutToSchedule,
  };
}
