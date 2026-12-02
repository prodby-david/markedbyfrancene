import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router';
import { brandContact } from '../../data/brand';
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
              className="font-display text-3xl font-normal italic tracking-[-0.02em] text-espresso sm:text-4xl"
            >
              {brandContact.artistName}
            </Link>
            <p className="mt-1 text-sm font-medium text-taupe">
              {brandContact.roleTitle}
            </p>
            <div className="mt-4 flex flex-col gap-2.5 text-sm leading-relaxed text-taupe">
              <a
                href={brandContact.phoneHref}
                className="inline-flex items-center gap-2 transition-colors hover:text-rosewood"
              >
                <Phone className="h-4 w-4 text-rosewood" aria-hidden="true" />
                <span className="tabular-nums">{brandContact.phoneDisplay}</span>
              </a>
              <a
                href={`mailto:${brandContact.email}`}
                className="inline-flex items-center gap-2 transition-colors hover:text-rosewood"
              >
                <Mail className="h-4 w-4 text-rosewood" aria-hidden="true" />
                <span>{brandContact.email}</span>
              </a>
              <div className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-rosewood" aria-hidden="true" />
                <span>{brandContact.serviceArea}</span>
              </div>
              <div className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-rosewood" aria-hidden="true" />
                <span>{brandContact.timezoneLabel}</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-sans text-base font-semibold tracking-tight text-espresso">
              Explore
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm leading-relaxed text-taupe">
              <li>
                <Link to="/" className="transition-colors hover:text-rosewood">
                  Home
                </Link>
              </li>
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
            <h2 className="font-sans text-base font-semibold tracking-tight text-espresso">
              Client Portal
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm leading-relaxed text-taupe">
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

        <div className="mt-10 border-t border-border-warm pt-6 text-xs text-taupe">
          <p>
            © {new Date().getFullYear()} {brandContact.brandName}. All rights
            reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}
