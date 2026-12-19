import { clientNavItems } from '../constants/clientNavigation';
import type { ClientNavIconKey } from '../types/clientFeature.types';

export function getClientNavBadgeCount(
  icon: ClientNavIconKey,
  actionNeededCount: number,
): number {
  return icon === 'bookings' ? actionNeededCount : 0;
}

export function getClientPageTitle(pathname: string): string {
  if (pathname.startsWith('/bookings/') && pathname !== '/bookings') {
    return 'Booking details';
  }

  const matched =
    clientNavItems.find((item) =>
      item.end ? pathname === item.to : pathname.startsWith(item.to),
    ) ?? clientNavItems[0];

  return matched.label;
}
