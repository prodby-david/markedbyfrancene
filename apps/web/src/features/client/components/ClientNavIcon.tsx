import { Award, CalendarCheck, CalendarPlus, User } from 'lucide-react';
import type { ClientNavIconProps } from '../types/clientFeature.types';

export function ClientNavIcon({ icon, className }: ClientNavIconProps) {
  switch (icon) {
    case 'bookings':
      return <CalendarCheck className={className} aria-hidden="true" />;
    case 'book':
      return <CalendarPlus className={className} aria-hidden="true" />;
    case 'loyalty':
      return <Award className={className} aria-hidden="true" />;
    case 'profile':
      return <User className={className} aria-hidden="true" />;
  }
}
