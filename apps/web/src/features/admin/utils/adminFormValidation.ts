import { parsePesosToCentavos } from '../../../shared/lib/currency';
import { parseUuid } from '../../../shared/lib/validation';
import type {
  UpsertAddonPayload,
  UpsertServicePayload,
} from '../../../shared/types/admin.types';
import type { ServiceCategory } from '../../../shared/types/catalog.types';
import type { ValidationResult } from '../types/adminNav.types';

const MAX_MONEY_CENTAVOS = 100_000_000;
const MAX_SERVICE_NAME_LENGTH = 120;
const MAX_SERVICE_DESCRIPTION_LENGTH = 2000;
const MAX_ADDON_NAME_LENGTH = 120;
const MAX_ADDON_DESCRIPTION_LENGTH = 255;

function parseStrictNonNegativeInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function validateServiceForm(input: {
  name: string;
  category: ServiceCategory;
  description: string;
  durationMinutes: string;
  basePricePesos: string;
  isActive: boolean;
}): ValidationResult<UpsertServicePayload> {
  const trimmedName = input.name.trim();
  const trimmedDescription = input.description.trim();
  const parsedDuration = parseStrictNonNegativeInt(input.durationMinutes);
  const parsedBase = parsePesosToCentavos(input.basePricePesos, {
    maxCentavos: MAX_MONEY_CENTAVOS,
  });

  if (!trimmedName || !trimmedDescription) {
    return { ok: false, error: 'Service name and description are required.' };
  }
  if (trimmedName.length > MAX_SERVICE_NAME_LENGTH) {
    return {
      ok: false,
      error: `Service name must be ${MAX_SERVICE_NAME_LENGTH} characters or fewer.`,
    };
  }
  if (trimmedDescription.length > MAX_SERVICE_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      error: `Description must be ${MAX_SERVICE_DESCRIPTION_LENGTH} characters or fewer.`,
    };
  }
  if (parsedDuration === null || parsedDuration < 1 || parsedDuration > 720) {
    return {
      ok: false,
      error: 'Duration must be between 1 and 720 minutes.',
    };
  }
  if (parsedBase === null) {
    return {
      ok: false,
      error: 'Enter a valid PHP price up to ₱1,000,000.00.',
    };
  }

  return {
    ok: true,
    data: {
      name: trimmedName,
      category: input.category,
      description: trimmedDescription,
      duration_minutes: parsedDuration,
      base_price_centavos: parsedBase,
      is_active: input.isActive,
    },
  };
}

function parseOptionalServiceId(
  value: string,
  emptySentinel: 'global',
): { ok: true; value: string | null } | { ok: false } {
  if (value === emptySentinel) {
    return { ok: true, value: null };
  }
  const parsed = parseUuid(value);
  if (parsed === null) {
    return { ok: false };
  }
  return { ok: true, value: parsed };
}

export function validateAddonForm(input: {
  name: string;
  serviceIdValue: string;
  description: string;
  pricePesos: string;
  extraMinutes: string;
  maxQuantity: string;
  isActive: boolean;
}): ValidationResult<UpsertAddonPayload> {
  const trimmedName = input.name.trim();
  const trimmedDescription = input.description.trim();
  const parsedPrice = parsePesosToCentavos(input.pricePesos, {
    maxCentavos: MAX_MONEY_CENTAVOS,
  });
  const parsedExtra = parseStrictNonNegativeInt(input.extraMinutes);
  const parsedMaxQty = parseStrictNonNegativeInt(input.maxQuantity);
  const parsedServiceId = parseOptionalServiceId(input.serviceIdValue, 'global');

  if (!trimmedName) {
    return { ok: false, error: 'Add-on name is required.' };
  }
  if (trimmedName.length > MAX_ADDON_NAME_LENGTH) {
    return {
      ok: false,
      error: `Add-on name must be ${MAX_ADDON_NAME_LENGTH} characters or fewer.`,
    };
  }
  if (trimmedDescription.length > MAX_ADDON_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      error: `Description must be ${MAX_ADDON_DESCRIPTION_LENGTH} characters or fewer.`,
    };
  }
  if (!parsedServiceId.ok) {
    return { ok: false, error: 'Select a valid service scope for this add-on.' };
  }
  if (parsedPrice === null) {
    return {
      ok: false,
      error: 'Enter a valid PHP price up to ₱1,000,000.00.',
    };
  }
  if (parsedExtra === null || parsedExtra < 0 || parsedExtra > 480) {
    return {
      ok: false,
      error: 'Extra minutes must be between 0 and 480.',
    };
  }
  if (parsedMaxQty === null || parsedMaxQty < 1 || parsedMaxQty > 50) {
    return {
      ok: false,
      error: 'Max quantity must be between 1 and 50.',
    };
  }

  return {
    ok: true,
    data: {
      service_id: parsedServiceId.value,
      name: trimmedName,
      description: trimmedDescription || null,
      price_centavos: parsedPrice,
      extra_minutes: parsedExtra,
      max_quantity: parsedMaxQty,
      is_active: input.isActive,
    },
  };
}
