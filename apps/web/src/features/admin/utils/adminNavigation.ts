import {
  adminMorePaths,
  adminNavGroups,
  adminNavItems,
} from '../constants/adminNavigation';
import type { AdminNavIconKey, AdminRouteMeta } from '../types/adminNav.types';

export function isAdminMoreRoute(pathname: string): boolean {
  return adminMorePaths.has(pathname);
}

export function getAdminNavBadgeCount(
  icon: AdminNavIconKey,
  pendingVerificationsCount: number,
): number {
  return icon === 'bookings' ? pendingVerificationsCount : 0;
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
