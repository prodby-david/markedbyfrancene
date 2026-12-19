export type ClientNavIconKey =
  | 'bookings'
  | 'book'
  | 'profile'
  | 'services';

export type ClientNavGroupKey = 'appointments' | 'account' | 'studio';

export interface ClientNavIconProps {
  icon: ClientNavIconKey;
  className?: string;
}

export interface ClientNavItem {
  label: string;
  shortLabel: string;
  to: string;
  icon: ClientNavIconKey;
  group: ClientNavGroupKey;
  end?: boolean;
}

export interface ClientNavGroup {
  key: ClientNavGroupKey;
  label: string;
  items: readonly ClientNavItem[];
}

export interface ClientMobileBottomNavProps {
  actionNeededCount: number;
}
