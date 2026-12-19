import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router';
import { brandContact } from '../constants/brand';
import { Container } from '../ui/Container';
import { publicNavLinks } from './navigation';

export function SiteFooter() {
  return (
    <footer className="border-t border-border-warm bg-sand/70 text-espresso">
      <Container className="py-12 sm:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              to="/"
              className="inline-block transition-opacity hover:opacity-80"
            >
              <img
                src="/images/logo.png"
                alt={brandContact.brandName}
                width={1296}
                height={617}
                decoding="async"
                className="h-12 w-auto sm:h-14"
              />
            </Link>
            <p className="mt-3 text-sm font-medium text-espresso">
              {brandContact.artistName}
            </p>
            <p className="mt-0.5 text-sm text-taupe">
              {brandContact.roleTitle}
            </p>
            <div className="mt-4 flex flex-col gap-2.5 text-sm font-normal leading-[1.45] text-taupe">
              <a
                href={brandContact.phoneHref}
                className="inline-flex items-center gap-2 transition-colors hover:text-rosewood"
              >
                <Phone className="h-4 w-4 text-rosewood" aria-hidden="true" />
                <span className="tabular-nums">{brandContact.phoneDisplay}</span>
              </a>
              <a
                href={`mailto:${brandContact.email}`}
                className="inline-flex items-center gap-2 break-all transition-colors hover:text-rosewood"
              >
                <Mail className="h-4 w-4 shrink-0 text-rosewood" aria-hidden="true" />
                <span>{brandContact.email}</span>
              </a>
              <div className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-rosewood" aria-hidden="true" />
                <span>{brandContact.serviceArea}</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-sans text-base font-semibold leading-[1.3] tracking-tight text-espresso">
              Explore
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm font-normal leading-[1.45] text-taupe">
              {publicNavLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="transition-colors hover:text-rosewood"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-sans text-base font-semibold leading-[1.3] tracking-tight text-espresso">
              Client Portal
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm font-normal leading-[1.45] text-taupe">
              <li>
                <Link
                  to="/login"
                  className="transition-colors hover:text-rosewood"
                >
                  Sign In to Manage Bookings
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="transition-colors hover:text-rosewood"
                >
                  Create Client Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border-warm pt-6 text-xs leading-[1.4] text-taupe sm:flex-row sm:items-center sm:justify-between">
          <p className="tabular-nums">
            © {new Date().getFullYear()} {brandContact.brandName}. All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              to="/terms"
              className="transition-colors hover:text-rosewood"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              to="/privacy"
              className="transition-colors hover:text-rosewood"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
