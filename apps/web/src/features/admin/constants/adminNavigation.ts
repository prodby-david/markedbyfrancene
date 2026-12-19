import type { ServiceCategory } from '../../../shared/types/catalog.types';
import type { BookingStatusFilterOption } from '../types/adminBookings.types';
import type {
  AdminNavGroup,
  AdminNavIconKey,
  AdminNavItem,
} from '../types/adminNav.types';

export const adminNavItems: readonly AdminNavItem[] = [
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
    description: 'Monthly calendar, date availability, and weekly booking hours',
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
];

const allAdminNavGroups: readonly AdminNavGroup[] = [
  {
    key: 'operations',
    label: 'Daily desk',
    items: adminNavItems.filter((item) => item.group === 'operations'),
  },
  {
    key: 'catalog',
    label: 'Services & add-ons',
    items: adminNavItems.filter((item) => item.group === 'catalog'),
  },
];

export const adminNavGroups: readonly AdminNavGroup[] =
  allAdminNavGroups.filter((group) => group.items.length > 0);

const bottomNavIcons = new Set<AdminNavIconKey>([
  'bookings',
  'schedule',
  'services',
]);

export const adminBottomNavItems: readonly AdminNavItem[] =
  adminNavItems.filter((item) => bottomNavIcons.has(item.icon));

export const adminMorePaths = new Set(
  adminNavItems
    .filter((item) => !bottomNavIcons.has(item.icon))
    .map((item) => item.to),
);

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

export const serviceCategories: readonly ServiceCategory[] = [
  'Bridal',
  'Debut',
  'Soft Glam',
  'Editorial',
];
