import { AnimatePresence, motion } from 'motion/react';
import { NavLink } from 'react-router';
import { cn } from '../lib/cn';
import { drawerVariants } from '../lib/motion';
import type { AuthUser } from '../types/api.types';
import { ButtonLink } from '../ui/Button';
import { MOBILE_NAV_PANEL_ID, publicNavLinks } from './navigation';

interface SiteMobileNavProps {
  isOpen: boolean;
  user: AuthUser | null | undefined;
  onClose: () => void;
}

function getMobileNavLinkClass({ isActive }: { isActive: boolean }): string {
  return cn(
    'rounded-md px-3 py-2.5 text-sm font-medium uppercase tracking-wide transition-colors',
    isActive ? 'bg-sand text-rosewood' : 'text-espresso hover:bg-sand/60',
  );
}

export function SiteMobileNav({ isOpen, user, onClose }: SiteMobileNavProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id={MOBILE_NAV_PANEL_ID}
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={drawerVariants}
          className="border-t border-border-warm bg-cream px-5 pb-6 pt-4 lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {publicNavLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                className={getMobileNavLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-border-warm pt-4">
            {user ? (
              user.role === 'admin' ? (
                <ButtonLink
                  to="/admin/bookings"
                  variant="primary"
                  size="md"
                  fullWidth
                  onClick={onClose}
                >
                  Admin portal
                </ButtonLink>
              ) : (
                <ButtonLink
                  to="/bookings"
                  variant="primary"
                  size="md"
                  fullWidth
                  onClick={onClose}
                >
                  My bookings
                </ButtonLink>
              )
            ) : (
              <ButtonLink
                to="/login"
                variant="primary"
                size="md"
                fullWidth
                onClick={onClose}
              >
                SIGN IN
              </ButtonLink>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
