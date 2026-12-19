import type { UsePortalSidebarReturn } from '../../../shared/types/ui.types';

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type AdminNavIconKey = 'bookings' | 'services' | 'schedule';

export type AdminNavGroupKey = 'operations' | 'catalog';

export interface AdminNavItem {
  label: string;
  shortLabel: string;
  description: string;
  to: string;
  icon: AdminNavIconKey;
  group: AdminNavGroupKey;
  end?: boolean;
}

export interface AdminNavGroup {
  key: AdminNavGroupKey;
  label: string;
  items: readonly AdminNavItem[];
}

export interface AdminRouteMeta {
  groupLabel: string;
  pageTitle: string;
}

export interface AdminNavIconProps {
  icon: AdminNavIconKey;
  className?: string;
}

export interface ClientMonogramProps {
  name: string;
  size?: 'sm' | 'md';
  className?: string;
}

export interface AdminNoticeProps {
  tone: 'error' | 'success';
  message: string;
  className?: string;
}

export interface AdminFilterPillOption<TValue extends string> {
  value: TValue;
  label: string;
}

export interface AdminFilterPillsProps<TValue extends string> {
  ariaLabel: string;
  options: readonly AdminFilterPillOption<TValue>[];
  activeValue: TValue;
  onChange: (value: TValue) => void;
  getCount: (value: TValue) => number;
}

export interface AdminStatStripItem {
  label: string;
  value: string | number;
  hint?: string;
  accent?: boolean;
}

export interface AdminStatStripProps {
  ariaLabel: string;
  items: readonly AdminStatStripItem[];
}

export interface ShimmedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  loading?: 'eager' | 'lazy';
  className?: string;
  containerClassName?: string;
}

export interface AdminMobileBottomNavProps {
  pendingVerificationsCount: number;
  mobileOpen: boolean;
  onOpenMore: () => void;
}

export interface UseAdminSidebarReturn extends UsePortalSidebarReturn {
  isQuickJumpOpen: boolean;
  openQuickJump: () => void;
  closeQuickJump: () => void;
}
