import type { NavLinkItem } from '../types/ui.types';

export const MOBILE_NAV_PANEL_ID = 'mobile-navigation-panel';

export const publicNavLinks: readonly NavLinkItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
];
