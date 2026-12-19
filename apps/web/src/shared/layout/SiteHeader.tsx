import { Menu, X } from 'lucide-react';
import { Link } from 'react-router';
import { brandContact } from '../constants/brand';
import { useAuthUser } from '../hooks/useAuthUser';
import { useMobileNav } from '../hooks/useMobileNav';
import { Container } from '../ui/Container';
import { MOBILE_NAV_PANEL_ID } from './navigation';
import { SiteDesktopNav } from './SiteDesktopNav';
import { SiteMobileNav } from './SiteMobileNav';

export function SiteHeader() {
  const { isOpen, close, toggle } = useMobileNav();
  const { data: user } = useAuthUser();

  return (
    <header className="sticky top-0 z-40 border-b border-espresso bg-cream/95 backdrop-blur-sm">
      <Container className="flex h-18 items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex shrink-0 items-center transition-opacity hover:opacity-80"
        >
          <img
            src="/images/logo.png"
            alt={brandContact.brandName}
            width={1296}
            height={617}
            decoding="async"
            className="h-10 w-auto -translate-y-[1px] sm:h-11"
          />
        </Link>

        <SiteDesktopNav user={user} />

        <button
          type="button"
          onClick={toggle}
          aria-expanded={isOpen}
          aria-controls={MOBILE_NAV_PANEL_ID}
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border-warm bg-cream text-espresso transition-colors hover:bg-sand cursor-pointer lg:hidden"
        >
          {isOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </Container>

      <SiteMobileNav isOpen={isOpen} user={user} onClose={close} />
    </header>
  );
}
