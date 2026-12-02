import type {
  ClientBookingStepMeta,
  ClientBookingsTabOption,
  ClientNavItem,
} from '../types/clientFeature.types';

export const clientNavItems: readonly ClientNavItem[] = [
  {
    label: 'Bookings',
    shortLabel: 'Bookings',
    to: '/bookings',
    icon: 'bookings',
    end: true,
  },
  {
    label: 'Book session',
    shortLabel: 'Book',
    to: '/book',
    icon: 'book',
  },
  {
    label: 'Loyalty',
    shortLabel: 'Loyalty',
    to: '/loyalty',
    icon: 'loyalty',
  },
  {
    label: 'Profile',
    shortLabel: 'Profile',
    to: '/profile',
    icon: 'profile',
  },
];

export const clientBookingTabOptions: readonly ClientBookingsTabOption[] = [
  { value: 'action', label: 'Action needed' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
];

export const clientBookingSteps: readonly ClientBookingStepMeta[] = [
  { key: 'service', label: 'Service package', shortLabel: 'Service' },
  { key: 'addons', label: 'Location and add-ons', shortLabel: 'Location' },
  { key: 'schedule', label: 'Date and time (PHT)', shortLabel: 'Schedule' },
  { key: 'review', label: 'Review and hold', shortLabel: 'Review' },
];

export const depositTransferGuidelines: readonly string[] = [
  'A 50% downpayment locks your selected Asia/Manila schedule for 2 hours after creating a hold.',
  'Upload a clear transfer screenshot or PDF (up to 5 MB) with your payment reference number.',
  'Verified receipts move your booking to Confirmed. Remaining balance and any location-based transportation fee settle on session day.',
];
