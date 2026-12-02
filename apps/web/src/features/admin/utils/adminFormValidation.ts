import { parsePesosToCentavos } from '../../../lib/currency';
import { parseUuid } from '../../../lib/validation';
import type {
  AvailabilityRuleInput,
  UpsertAddonPayload,
  UpsertAvailabilityOverridePayload,
  UpsertPortfolioItemPayload,
  UpsertServicePayload,
} from '../../../types/admin.types';
import type {
  CouponDiscountType,
  LoyaltyPolicy,
} from '../../../types/booking.types';
import type { ServiceCategory } from '../../../types/catalog.types';
import { weekdayNames } from '../data/adminNavigation';
import type { ValidationResult } from '../types/adminFeature.types';

export function validateServiceForm(input: {
  name: string;
  category: ServiceCategory;
  description: string;
  durationMinutes: string;
  basePricePesos: string;
  depositPesos: string;
  isActive: boolean;
}): ValidationResult<UpsertServicePayload> {
  const parsedDuration = Number.parseInt(input.durationMinutes, 10);
  const parsedBase = parsePesosToCentavos(input.basePricePesos);
  const parsedDeposit = parsePesosToCentavos(input.depositPesos);

  if (!input.name.trim() || !input.description.trim()) {
    return { ok: false, error: 'Service name and description are required.' };
  }
  if (Number.isNaN(parsedDuration) || parsedDuration <= 0) {
    return {
      ok: false,
      error: 'Duration must be a positive number of minutes.',
    };
  }
  if (parsedBase === null || parsedDeposit === null) {
    return {
      ok: false,
      error: 'Enter valid PHP amounts (up to 2 decimal places).',
    };
  }
  if (parsedDeposit > parsedBase) {
    return {
      ok: false,
      error: 'Required deposit cannot exceed the base service price.',
    };
  }

  return {
    ok: true,
    data: {
      name: input.name.trim(),
      category: input.category,
      description: input.description.trim(),
      duration_minutes: parsedDuration,
      base_price_centavos: parsedBase,
      deposit_centavos: parsedDeposit,
      is_active: input.isActive,
    },
  };
}

function parseOptionalServiceId(
  value: string,
  emptySentinel: 'global' | 'none',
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
  const parsedPrice = parsePesosToCentavos(input.pricePesos);
  const parsedExtra = Number.parseInt(input.extraMinutes, 10);
  const parsedMaxQty = Number.parseInt(input.maxQuantity, 10);
  const parsedServiceId = parseOptionalServiceId(input.serviceIdValue, 'global');

  if (!input.name.trim()) {
    return { ok: false, error: 'Add-on name is required.' };
  }
  if (!parsedServiceId.ok) {
    return { ok: false, error: 'Select a valid service scope for this add-on.' };
  }
  if (parsedPrice === null) {
    return { ok: false, error: 'Enter a valid PHP price amount.' };
  }
  if (Number.isNaN(parsedExtra) || parsedExtra < 0) {
    return { ok: false, error: 'Extra minutes must be 0 or greater.' };
  }
  if (Number.isNaN(parsedMaxQty) || parsedMaxQty < 1) {
    return { ok: false, error: 'Max quantity must be at least 1.' };
  }

  return {
    ok: true,
    data: {
      service_id: parsedServiceId.value,
      name: input.name.trim(),
      description: input.description.trim() || null,
      price_centavos: parsedPrice,
      extra_minutes: parsedExtra,
      max_quantity: parsedMaxQty,
      is_active: input.isActive,
    },
  };
}

export function validatePortfolioForm(input: {
  title: string;
  category: ServiceCategory;
  serviceIdValue: string;
  caption: string;
  previewUrl: string;
  isPublished: boolean;
}): ValidationResult<UpsertPortfolioItemPayload> {
  const parsedServiceId = parseOptionalServiceId(input.serviceIdValue, 'none');

  if (!input.title.trim()) {
    return { ok: false, error: 'Look title is required.' };
  }
  if (!parsedServiceId.ok) {
    return { ok: false, error: 'Select a valid linked service.' };
  }
  if (!input.previewUrl) {
    return {
      ok: false,
      error: 'Upload a JPEG, PNG, or WEBP portfolio image.',
    };
  }

  return {
    ok: true,
    data: {
      title: input.title.trim(),
      category: input.category,
      service_id: parsedServiceId.value,
      caption: input.caption.trim() || null,
      public_url: input.previewUrl,
      is_published: input.isPublished,
    },
  };
}

export function validateDateOverrideForm(input: {
  date: string;
  isClosed: boolean;
  startTime: string;
  endTime: string;
  reason: string;
}): ValidationResult<UpsertAvailabilityOverridePayload> {
  if (!input.date) {
    return { ok: false, error: 'Select a target Asia/Manila date.' };
  }
  if (!input.isClosed && input.startTime >= input.endTime) {
    return {
      ok: false,
      error: 'Custom end time must be later than start time.',
    };
  }

  return {
    ok: true,
    data: {
      date: input.date,
      is_closed: input.isClosed,
      start_time: input.isClosed ? null : input.startTime,
      end_time: input.isClosed ? null : input.endTime,
      reason: input.reason.trim() || null,
    },
  };
}

export function validateWeeklyRules(
  rules: AvailabilityRuleInput[],
): string | null {
  for (const rule of rules) {
    if (rule.is_active && rule.start_time >= rule.end_time) {
      return `${weekdayNames[rule.day_of_week]} end time must be later than start time.`;
    }
  }
  return null;
}

export function validateLoyaltyPolicyForm(
  input: {
    isActive: boolean;
    requiredCompleted: string;
    repeatsEveryMilestone: boolean;
    autoIssue: boolean;
    discountType: CouponDiscountType;
    discountPesos: string;
    discountPercent: string;
    validityDays: string;
    codePrefix: string;
  },
  fallbackPolicy: LoyaltyPolicy,
): ValidationResult<LoyaltyPolicy> {
  const parsedRequired = Number.parseInt(input.requiredCompleted, 10);
  const parsedPesosCentavos = parsePesosToCentavos(input.discountPesos);
  const parsedPercent = Number.parseInt(input.discountPercent, 10);
  const parsedValidity = Number.parseInt(input.validityDays, 10);

  if (Number.isNaN(parsedRequired) || parsedRequired < 1) {
    return {
      ok: false,
      error: 'Completed sessions required must be at least 1.',
    };
  }
  if (
    input.discountType === 'fixed_centavos' &&
    (parsedPesosCentavos === null || parsedPesosCentavos <= 0)
  ) {
    return {
      ok: false,
      error: 'Enter a valid PHP discount amount above zero.',
    };
  }
  if (
    input.discountType === 'percentage' &&
    (Number.isNaN(parsedPercent) || parsedPercent < 1 || parsedPercent > 90)
  ) {
    return {
      ok: false,
      error: 'Percentage discount must be between 1 and 90.',
    };
  }
  if (Number.isNaN(parsedValidity) || parsedValidity < 7) {
    return { ok: false, error: 'Coupon validity must be at least 7 days.' };
  }
  if (!input.codePrefix.trim()) {
    return {
      ok: false,
      error: 'Enter a short coupon code prefix such as MBF-LOYAL.',
    };
  }

  return {
    ok: true,
    data: {
      is_active: input.isActive,
      required_completed_bookings: parsedRequired,
      repeats_every_milestone: input.repeatsEveryMilestone,
      discount_type: input.discountType,
      discount_amount_centavos:
        parsedPesosCentavos ?? fallbackPolicy.discount_amount_centavos,
      discount_percentage: Number.isNaN(parsedPercent)
        ? fallbackPolicy.discount_percentage
        : parsedPercent,
      validity_days: parsedValidity,
      code_prefix: input.codePrefix.trim().toUpperCase(),
      auto_issue_on_completion: input.autoIssue,
    },
  };
}
