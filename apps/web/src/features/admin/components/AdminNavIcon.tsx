import {
  CalendarCheck,
  CalendarClock,
  Gift,
  Images,
  LayoutDashboard,
  MessageSquareHeart,
  Sparkles,
} from 'lucide-react';
import { cn } from '../../../lib/cn';
import type { AdminNavIconProps } from '../types/adminFeature.types';

export function AdminNavIcon({ icon, className }: AdminNavIconProps) {
  const iconClass = cn('h-[18px] w-[18px] shrink-0', className);

  switch (icon) {
    case 'overview':
      return <LayoutDashboard className={iconClass} aria-hidden="true" />;
    case 'bookings':
      return <CalendarCheck className={iconClass} aria-hidden="true" />;
    case 'schedule':
      return <CalendarClock className={iconClass} aria-hidden="true" />;
    case 'services':
      return <Sparkles className={iconClass} aria-hidden="true" />;
    case 'portfolio':
      return <Images className={iconClass} aria-hidden="true" />;
    case 'loyalty':
      return <Gift className={iconClass} aria-hidden="true" />;
    case 'reviews':
      return <MessageSquareHeart className={iconClass} aria-hidden="true" />;
  }
}
