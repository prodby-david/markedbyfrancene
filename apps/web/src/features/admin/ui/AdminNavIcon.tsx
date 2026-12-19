import {
  CalendarCheck,
  CalendarClock,
  ClipboardList,
} from 'lucide-react';
import { cn } from '../../../shared/lib/cn';
import type { AdminNavIconProps } from '../types/adminNav.types';

export function AdminNavIcon({ icon, className }: AdminNavIconProps) {
  const iconClass = cn('h-[18px] w-[18px] shrink-0', className);

  switch (icon) {
    case 'bookings':
      return <CalendarCheck className={iconClass} aria-hidden="true" />;
    case 'schedule':
      return <CalendarClock className={iconClass} aria-hidden="true" />;
    case 'services':
      return <ClipboardList className={iconClass} aria-hidden="true" />;
  }
}
