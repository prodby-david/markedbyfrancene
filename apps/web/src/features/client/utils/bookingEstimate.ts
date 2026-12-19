import type { Service, ServiceAddon } from '../../../shared/types/catalog.types';
import type {
  BookingPriceEstimate,
  ClientBookingStepKey,
} from '../types/clientFeature.types';

export function calculateBookingEstimate(
  service: Service | null,
  availableAddons: readonly ServiceAddon[],
  addonQuantities: Readonly<Record<string, number>>,
  estimatedOneWayFareCentavos: number | null = null,
): BookingPriceEstimate {
  if (!service) {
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

  const estimatedTravelCentavos =
    estimatedOneWayFareCentavos !== null && estimatedOneWayFareCentavos > 0
      ? estimatedOneWayFareCentavos * 2
      : 0;
  const estimatedTotalCentavos =
    service.base_price_centavos + addonsCentavos + estimatedTravelCentavos;

  return {
    baseCentavos: service.base_price_centavos,
    addonsCentavos,
    estimatedTotalCentavos,
    requiredDepositCentavos: Math.floor((estimatedTotalCentavos + 1) / 2),
    totalDurationMinutes: service.duration_minutes + extraMinutes,
  };
}

export function canAdvanceBookingStep(
  stepKey: ClientBookingStepKey,
  input: {
    hasService: boolean;
    serviceAddress: string;
    hasInvalidFareInput?: boolean;
    selectedDate: string | null;
    selectedSlotUtc: string | null;
  },
): boolean {
  if (stepKey === 'service') {
    return input.hasService;
  }
  if (stepKey === 'addons') {
    return input.serviceAddress.trim().length >= 8 && !input.hasInvalidFareInput;
  }
  if (stepKey === 'schedule') {
    return Boolean(input.selectedDate && input.selectedSlotUtc);
  }
  if (stepKey === 'review') {
    return Boolean(input.hasService && input.selectedDate && input.selectedSlotUtc);
  }
  return true;
}
