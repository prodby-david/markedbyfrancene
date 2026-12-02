import type { AvailabilityRuleInput } from '../../../types/admin.types';
import type { ServiceCategory } from '../../../types/catalog.types';
import type {
  AdminNavGroup,
  AdminNavIconKey,
  AdminNavItem,
  AdminRouteMeta,
  BookingStatusFilterOption,
  LoyaltyCouponFilter,
  PortfolioVisibilityFilter,
  ReviewModerationFilter,
} from '../types/adminFeature.types';

export const adminNavItems: readonly AdminNavItem[] = [
  {
    label: 'Overview',
    shortLabel: 'Desk',
    description: 'Booking numbers, pending receipts, and seven-day run sheet',
    to: '/admin',
    icon: 'overview',
    group: 'operations',
    end: true,
  },
  {
    label: 'Bookings',
    shortLabel: 'Bookings',
    description: 'Reservation ledger, deposit proofs, and session outcomes',
    to: '/admin/bookings',
    icon: 'bookings',
    group: 'operations',
  },
  {
    label: 'Schedule',
    shortLabel: 'Schedule',
    description: 'Weekly Asia/Manila hours and blackout date overrides',
    to: '/admin/schedule',
    icon: 'schedule',
    group: 'operations',
  },
  {
    label: 'Services',
    shortLabel: 'Services',
    description: 'Makeup packages, PHP rates, downpayments, and add-ons',
    to: '/admin/services',
    icon: 'services',
    group: 'catalog',
  },
  {
    label: 'Portfolio',
    shortLabel: 'Portfolio',
    description: 'Lookbook imagery, ordering, and public visibility',
    to: '/admin/portfolio',
    icon: 'portfolio',
    group: 'catalog',
  },
  {
    label: 'Loyalty',
    shortLabel: 'Loyalty',
    description: 'Repeat-client five-visit coupons and discount rules',
    to: '/admin/loyalty',
    icon: 'loyalty',
    group: 'clients',
  },
  {
    label: 'Reviews',
    shortLabel: 'Reviews',
    description: 'Verified client testimonial publishing and moderation',
    to: '/admin/reviews',
    icon: 'reviews',
    group: 'clients',
  },
];

export const adminNavGroups: readonly AdminNavGroup[] = [
  {
    key: 'operations',
    label: 'Daily desk',
    items: adminNavItems.filter((item) => item.group === 'operations'),
  },
  {
    key: 'catalog',
    label: 'Services & lookbook',
    items: adminNavItems.filter((item) => item.group === 'catalog'),
  },
  {
    key: 'clients',
    label: 'Clients and trust',
    items: adminNavItems.filter((item) => item.group === 'clients'),
  },
];

export const adminBottomNavItems: readonly AdminNavItem[] = [
  adminNavItems[0],
  adminNavItems[1],
  adminNavItems[2],
  adminNavItems[5],
];

const adminMorePaths = new Set([
  '/admin/services',
  '/admin/portfolio',
  '/admin/reviews',
]);

export function isAdminMoreRoute(pathname: string): boolean {
  return adminMorePaths.has(pathname);
}

export function getAdminNavBadgeCount(
  icon: AdminNavIconKey,
  counts: {
    pendingVerificationsCount: number;
    unclaimedRewardsCount: number;
  },
): number {
  if (icon === 'bookings') {
    return counts.pendingVerificationsCount;
  }
  if (icon === 'loyalty') {
    return counts.unclaimedRewardsCount;
  }
  return 0;
}

export function getAdminRouteMeta(pathname: string): AdminRouteMeta {
  const matched =
    adminNavItems.find((item) =>
      item.end ? pathname === item.to : pathname.startsWith(item.to),
    ) ?? adminNavItems[0];

  const group =
    adminNavGroups.find((entry) => entry.key === matched.group) ??
    adminNavGroups[0];

  return {
    groupLabel: group.label,
    pageTitle: matched.label,
  };
}

export const bookingStatusFilterOptions: readonly BookingStatusFilterOption[] =
  [
    { value: 'all', label: 'All bookings' },
    { value: 'pending_verification', label: 'Verifying deposit' },
    { value: 'pending_deposit', label: 'Pending deposit' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'completed', label: 'Completed' },
    { value: 'declined_by_admin', label: 'Declined' },
    { value: 'cancelled_by_client', label: 'Cancelled' },
    { value: 'expired', label: 'Expired' },
    { value: 'no_show', label: 'No-show' },
  ];

export const reviewFilterOptions: readonly {
  value: ReviewModerationFilter;
  label: string;
}[] = [
  { value: 'all', label: 'All verified' },
  { value: 'pending', label: 'Pending moderation' },
  { value: 'published', label: 'Published' },
];

export const couponStatusFilterOptions: readonly {
  value: LoyaltyCouponFilter;
  label: string;
}[] = [
  { value: 'all', label: 'All coupons' },
  { value: 'active', label: 'Active' },
  { value: 'redeemed', label: 'Redeemed' },
  { value: 'revoked', label: 'Revoked' },
];

export const portfolioVisibilityFilterOptions: readonly {
  value: PortfolioVisibilityFilter;
  label: string;
}[] = [
  { value: 'all', label: 'All looks' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
];

export const weekdayNames: readonly string[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const serviceCategories: readonly ServiceCategory[] = [
  'Bridal',
  'Debut',
  'Soft Glam',
  'Editorial',
];

export function createDefaultWeeklyRules(): AvailabilityRuleInput[] {
  return weekdayNames.map((_, index) => ({
    day_of_week: index as AvailabilityRuleInput['day_of_week'],
    is_active: index !== 1,
    start_time: '08:00',
    end_time: '18:00',
  }));
}
