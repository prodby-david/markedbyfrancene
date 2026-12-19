import type {
  ClientBookingStepMeta,
  ClientBookingsTabOption,
  ClientNavGroup,
  ClientNavIconKey,
  ClientNavItem,
} from '../types/clientFeature.types';

export const clientNavItems: readonly ClientNavItem[] = [
  {
    label: 'Bookings',
    shortLabel: 'Bookings',
    to: '/bookings',
    icon: 'bookings',
    group: 'appointments',
    end: true,
  },
  {
    label: 'Book session',
    shortLabel: 'Book',
    to: '/book',
    icon: 'book',
    group: 'appointments',
  },
  {
    label: 'Profile',
    shortLabel: 'Profile',
    to: '/profile',
    icon: 'profile',
    group: 'account',
  },
  {
    label: 'Services',
    shortLabel: 'Services',
    to: '/services',
    icon: 'services',
    group: 'studio',
  },
];

const allClientNavGroups: readonly ClientNavGroup[] = [
  {
    key: 'appointments',
    label: 'Appointments',
    items: clientNavItems.filter((item) => item.group === 'appointments'),
  },
  {
    key: 'account',
    label: 'Account',
    items: clientNavItems.filter((item) => item.group === 'account'),
  },
  {
    key: 'studio',
    label: 'Catalog',
    items: clientNavItems.filter((item) => item.group === 'studio'),
  },
];

export const clientNavGroups: readonly ClientNavGroup[] =
  allClientNavGroups.filter((group) => group.items.length > 0);

const bottomNavIcons = new Set<ClientNavIconKey>([
  'bookings',
  'book',
  'profile',
]);

export const clientBottomNavItems: readonly ClientNavItem[] =
  clientNavItems.filter((item) => bottomNavIcons.has(item.icon));

export const clientBookingTabOptions: readonly ClientBookingsTabOption[] = [
  { value: 'action', label: 'Action needed' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
];

export const clientBookingSteps: readonly ClientBookingStepMeta[] = [
  { key: 'service', label: 'Service package', shortLabel: 'Service' },
  { key: 'addons', label: 'Location and add-ons', shortLabel: 'Location' },
  { key: 'schedule', label: 'Date and time', shortLabel: 'Schedule' },
  { key: 'review', label: 'Review details', shortLabel: 'Review' },
  { key: 'payment', label: 'Payment', shortLabel: 'Payment' },
];

export const depositTransferGuidelines: readonly string[] = [
  'Proceeding to payment locks your selected slot for 15 minutes while you complete your 50% downpayment upload.',
  'Upload a clear transfer screenshot or PDF (up to 5 MB) with your payment reference number.',
  'Verified receipts move your booking to Confirmed. Remaining balance settles on session day.',
];
