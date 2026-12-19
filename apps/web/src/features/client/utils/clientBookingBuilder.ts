import type { Service, ServiceAddon } from '../../../shared/types/catalog.types';
import type {
  ClientBooking,
  CreateBookingPayload,
} from '../../../shared/types/client.types';
import type { ClientBookingStepKey } from '../types/clientBookWizard.types';
import { isHoldExpired } from './clientBookings';

export function resolveEffectiveService(
  activeServices: readonly Service[],
  selectedServiceId: string | null,
  initialServiceParam: string | null,
): Service | null {
  if (selectedServiceId !== null) {
    return (
      activeServices.find((service) => service.id === selectedServiceId) ??
      activeServices[0] ??
      null
    );
  }
  if (initialServiceParam) {
    const paramMatch = activeServices.find(
      (service) =>
        service.slug === initialServiceParam ||
        service.id === initialServiceParam,
    );
    if (paramMatch) {
      return paramMatch;
    }
  }
  return activeServices[0] ?? null;
}

export function expandSelectedAddonIds(
  availableAddons: readonly ServiceAddon[],
  addonQuantities: Readonly<Record<string, number>>,
): string[] {
  const ids: string[] = [];
  for (const addon of availableAddons) {
    const qty = addonQuantities[addon.id] ?? 0;
    for (let i = 0; i < qty; i += 1) {
      ids.push(addon.id);
    }
  }
  return ids;
}

export function findActiveCheckoutHold(
  bookings: readonly ClientBooking[],
  nowMs: number = Date.now(),
): ClientBooking | null {
  return (
    bookings.find(
      (booking) =>
        booking.status === 'pending_deposit' &&
        booking.deposit_proofs.length === 0 &&
        !isHoldExpired(booking.hold_expires_at, nowMs),
    ) ?? null
  );
}

export function getBookingStepBlockMessage(
  stepKey: ClientBookingStepKey,
  options?: { hasInvalidFareInput?: boolean },
): { title: string; description: string } | null {
  if (stepKey === 'addons') {
    if (options?.hasInvalidFareInput) {
      return {
        title: 'Invalid one-way fare',
        description:
          'Enter a valid PHP amount up to ₱50,000 for your estimated one-way fare, or clear the field.',
      };
    }
    return {
      title: 'Service address needed',
      description:
        'Enter the complete home, hotel, or event preparation address (at least 8 characters).',
    };
  }
  if (stepKey === 'schedule') {
    return {
      title: 'Select a date and open time',
      description: 'Pick an available slot before reviewing.',
    };
  }
  return null;
}

export function buildCreateBookingPayload(input: {
  serviceId: string;
  availableAddons: readonly ServiceAddon[];
  addonQuantities: Readonly<Record<string, number>>;
  serviceAddress: string;
  startAtUtc: string;
  clientNotes: string;
  estimatedOneWayFareCentavos: number | null;
}): CreateBookingPayload {
  const addons = input.availableAddons
    .map((addon) => ({
      service_addon_id: addon.id,
      quantity: input.addonQuantities[addon.id] ?? 0,
    }))
    .filter((item) => item.quantity > 0);

  return {
    service_id: input.serviceId,
    addons,
    service_address: input.serviceAddress.trim(),
    start_at: input.startAtUtc,
    client_notes: input.clientNotes.trim() || null,
    estimated_one_way_fare_centavos: input.estimatedOneWayFareCentavos,
  };
}
