import type {
  AdminBooking,
  AdminBookingFilters,
  AdminLoyaltyPayload,
  AdminReview,
  AdminSchedulePayload,
  AvailabilityOverride,
  AvailabilityRule,
  AvailabilityRuleInput,
  CompleteBookingResult,
  IssueLoyaltyCouponPayload,
  RescheduleBookingPayload,
  SaveOverrideResult,
  SaveRulesResult,
  UpsertAddonPayload,
  UpsertAvailabilityOverridePayload,
  UpsertPortfolioItemPayload,
  UpsertServicePayload,
} from '../types/admin.types';
import type { LoyaltyCoupon, LoyaltyPolicy } from '../types/booking.types';
import type { PortfolioItem, Service, ServiceAddon } from '../types/catalog.types';
import {
  deleteApiResource,
  getApiCollection,
  getApiResource,
  patchApiResource,
  postApiResource,
  putApiResource,
} from './client';
import { isApiErrorStatus } from './errors';

async function withNotFoundFallback<T>(
  request: Promise<T>,
  fallback: T,
): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (isApiErrorStatus(error, 404)) {
      return fallback;
    }
    throw error;
  }
}

export function fetchAdminBookings(
  filters?: AdminBookingFilters,
  signal?: AbortSignal,
): Promise<AdminBooking[]> {
  return withNotFoundFallback(
    getApiCollection<AdminBooking>('/api/admin/bookings', {
      params: {
        status:
          filters?.status && filters.status !== 'all'
            ? filters.status
            : undefined,
        search: filters?.search?.trim() || undefined,
      },
      signal,
    }),
    [],
  );
}

export function approveBookingDeposit(bookingId: string): Promise<AdminBooking> {
  return postApiResource<AdminBooking>(
    `/api/admin/bookings/${bookingId}/deposit/approve`,
  );
}

export function requestBookingDepositReupload(
  bookingId: string,
  rejectionReason: string,
): Promise<AdminBooking> {
  return postApiResource<AdminBooking>(
    `/api/admin/bookings/${bookingId}/deposit/request-reupload`,
    { rejection_reason: rejectionReason },
  );
}

export function declineAdminBooking(
  bookingId: string,
  reason: string,
): Promise<AdminBooking> {
  return postApiResource<AdminBooking>(
    `/api/admin/bookings/${bookingId}/decline`,
    { reason },
  );
}

export function rescheduleAdminBooking(
  bookingId: string,
  payload: RescheduleBookingPayload,
): Promise<AdminBooking> {
  return postApiResource<AdminBooking>(
    `/api/admin/bookings/${bookingId}/reschedule`,
    payload,
  );
}

export async function completeAdminBooking(
  bookingId: string,
): Promise<CompleteBookingResult> {
  const payload = await postApiResource<CompleteBookingResult | AdminBooking>(
    `/api/admin/bookings/${bookingId}/complete`,
  );
  return 'booking' in payload ? payload : { booking: payload, issued_coupon: null };
}

export function markNoShowAdminBooking(bookingId: string): Promise<AdminBooking> {
  return postApiResource<AdminBooking>(
    `/api/admin/bookings/${bookingId}/no-show`,
  );
}

export function fetchAdminServices(signal?: AbortSignal): Promise<Service[]> {
  return withNotFoundFallback(
    getApiCollection<Service>('/api/admin/services', { signal }),
    [],
  );
}

export function createAdminService(
  payload: UpsertServicePayload,
): Promise<Service> {
  return postApiResource<Service>('/api/admin/services', payload);
}

export function updateAdminService(
  serviceId: string,
  payload: Partial<UpsertServicePayload> & { sort_order?: number },
): Promise<Service> {
  return patchApiResource<Service>(`/api/admin/services/${serviceId}`, payload);
}

export function reorderAdminServices(
  serviceId: string,
  direction: 'up' | 'down',
): Promise<Service[]> {
  return patchApiResource<Service[]>(`/api/admin/services/${serviceId}`, {
    move: direction,
  });
}

export function upsertAdminAddon(
  payload: UpsertAddonPayload,
  addonId?: string,
): Promise<ServiceAddon> {
  return addonId
    ? patchApiResource<ServiceAddon>(`/api/admin/addons/${addonId}`, payload)
    : postApiResource<ServiceAddon>('/api/admin/addons', payload);
}

export function toggleAdminAddon(addonId: string): Promise<ServiceAddon> {
  return patchApiResource<ServiceAddon>(`/api/admin/addons/${addonId}`, {
    toggle_active: true,
  });
}

export async function fetchAdminSchedule(
  signal?: AbortSignal,
): Promise<AdminSchedulePayload> {
  const [rules, overrides] = await Promise.all([
    withNotFoundFallback(
      getApiCollection<AvailabilityRule>('/api/admin/availability/rules', {
        signal,
      }),
      [],
    ),
    withNotFoundFallback(
      getApiCollection<AvailabilityOverride>(
        '/api/admin/availability/overrides',
        { signal },
      ),
      [],
    ),
  ]);
  return { rules, overrides };
}

export function saveAdminWeeklyRules(
  rules: AvailabilityRuleInput[],
): Promise<SaveRulesResult> {
  return putApiResource<SaveRulesResult>('/api/admin/availability/rules', {
    rules,
  });
}

export function saveAdminAvailabilityOverride(
  payload: UpsertAvailabilityOverridePayload,
): Promise<SaveOverrideResult> {
  return postApiResource<SaveOverrideResult>(
    '/api/admin/availability/overrides',
    payload,
  );
}

export function deleteAdminAvailabilityOverride(
  overrideId: string,
): Promise<void> {
  return deleteApiResource(`/api/admin/availability/overrides/${overrideId}`);
}

export function fetchAdminPortfolio(
  signal?: AbortSignal,
): Promise<PortfolioItem[]> {
  return withNotFoundFallback(
    getApiCollection<PortfolioItem>('/api/admin/portfolio', { signal }),
    [],
  );
}

export function createAdminPortfolioItem(
  payload: UpsertPortfolioItemPayload,
): Promise<PortfolioItem> {
  return postApiResource<PortfolioItem>('/api/admin/portfolio', payload);
}

export function updateAdminPortfolioItem(
  itemId: string,
  payload: Partial<UpsertPortfolioItemPayload>,
): Promise<PortfolioItem> {
  return patchApiResource<PortfolioItem>(
    `/api/admin/portfolio/${itemId}`,
    payload,
  );
}

export function reorderAdminPortfolioItems(
  itemId: string,
  direction: 'up' | 'down',
): Promise<PortfolioItem[]> {
  return patchApiResource<PortfolioItem[]>(`/api/admin/portfolio/${itemId}`, {
    move: direction,
  });
}

export function deleteAdminPortfolioItem(itemId: string): Promise<void> {
  return deleteApiResource(`/api/admin/portfolio/${itemId}`);
}

export function fetchAdminReviews(signal?: AbortSignal): Promise<AdminReview[]> {
  return withNotFoundFallback(
    getApiCollection<AdminReview>('/api/admin/reviews', { signal }),
    [],
  );
}

export function moderateAdminReview(
  reviewId: string,
  isPublished: boolean,
): Promise<AdminReview> {
  return patchApiResource<AdminReview>(`/api/admin/reviews/${reviewId}`, {
    is_published: isPublished,
  });
}

export function fetchAdminLoyalty(
  signal?: AbortSignal,
): Promise<AdminLoyaltyPayload | null> {
  return withNotFoundFallback(
    getApiResource<AdminLoyaltyPayload>('/api/admin/loyalty', { signal }),
    null,
  );
}

export function updateAdminLoyaltyPolicy(
  payload: LoyaltyPolicy,
): Promise<LoyaltyPolicy> {
  return putApiResource<LoyaltyPolicy>('/api/admin/loyalty/policy', payload);
}

export function issueAdminLoyaltyCoupon(
  payload: IssueLoyaltyCouponPayload,
): Promise<LoyaltyCoupon> {
  return postApiResource<LoyaltyCoupon>('/api/admin/loyalty/coupons', payload);
}

export function redeemAdminLoyaltyCoupon(
  couponId: string,
  bookingReference?: string | null,
): Promise<LoyaltyCoupon> {
  return patchApiResource<LoyaltyCoupon>(
    `/api/admin/loyalty/coupons/${couponId}/redeem`,
    { booking_reference: bookingReference ?? null },
  );
}

export function revokeAdminLoyaltyCoupon(
  couponId: string,
  reason: string,
): Promise<LoyaltyCoupon> {
  return patchApiResource<LoyaltyCoupon>(
    `/api/admin/loyalty/coupons/${couponId}/revoke`,
    { reason },
  );
}
