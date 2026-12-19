import { NavLink } from 'react-router';
import { cn } from '../lib/cn';
import type { AuthUser } from '../types/api.types';
import { ButtonLink } from '../ui/Button';
import { publicNavLinks } from './navigation';

interface SiteDesktopNavProps {
  user: AuthUser | null | undefined;
}

function getDesktopNavLinkClass({ isActive }: { isActive: boolean }): string {
  return cn(
    'text-xs font-medium uppercase tracking-wide transition-colors hover:text-rosewood hover:underline hover:underline-offset-4',
    isActive
      ? 'text-rosewood underline underline-offset-4'
      : 'text-espresso',
  );
}

export function SiteDesktopNav({ user }: SiteDesktopNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="hidden items-center gap-6 lg:flex"
    >
      {publicNavLinks.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={getDesktopNavLinkClass}
        >
          {item.label}
        </NavLink>
      ))}
      {user ? (
        user.role === 'admin' ? (
          <ButtonLink to="/admin" variant="ghost" size="sm">
            ADMIN
          </ButtonLink>
        ) : (
          <NavLink to="/bookings" className={getDesktopNavLinkClass}>
            My bookings
          </NavLink>
        )
      ) : (
        <ButtonLink to="/login" variant="ghost" size="sm">
          SIGN IN
        </ButtonLink>
      )}
    </nav>
  );
}
