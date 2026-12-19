import { Mail, MapPin, Phone } from 'lucide-react';
import { brandContact } from '../../../shared/constants/brand';
import { Reveal } from '../../../shared/motion/Reveal';
import { ButtonLink } from '../../../shared/ui/Button';

export function ContactFeedbackColumn() {
  return (
    <div className="flex flex-col gap-12 lg:sticky lg:top-28 lg:col-span-5">
      <Reveal delay={0.08}>
        <div
          id="contact"
          className="rounded-md border-t-2 border-t-champagne bg-espresso p-8 text-center text-cream sm:p-12"
        >
          <h3 className="font-display text-[clamp(2rem,3.5vw,2.625rem)] font-normal italic leading-[1.08] tracking-[-0.015em] text-cream">
            Ready for your session?
          </h3>
          <p className="mx-auto mt-4 max-w-[46ch] text-base font-normal leading-[1.5] text-cream/90">
            Explore home-service packages, check real-time open slots in
            Philippine Standard Time, and reserve your look with a clear 50%
            downpayment.
          </p>
          <div className="mt-8">
            <ButtonLink
              to="/book"
              variant="cream"
              size="lg"
              fullWidth
            >
              Book your appointment
            </ButtonLink>
          </div>
        </div>
      </Reveal>

      <div className="flex flex-col items-center border-t border-border-warm pt-10 text-center">
        <p className="font-display text-5xl font-normal italic tracking-[-0.02em] text-espresso sm:text-6xl">
          {brandContact.artistName}
        </p>
        <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-taupe">
          {brandContact.roleTitle}
        </p>

        <ul className="mt-7 space-y-3 text-sm text-espresso">
          <li>
            <a
              href={brandContact.phoneHref}
              className="inline-flex items-center gap-2.5 py-1 transition-colors hover:text-rosewood"
            >
              <Phone className="h-4 w-4 text-rosewood" aria-hidden="true" />
              <span className="tabular-nums">{brandContact.phoneDisplay}</span>
            </a>
          </li>
          <li>
            <a
              href={`mailto:${brandContact.email}`}
              className="inline-flex items-center gap-2.5 py-1 transition-colors hover:text-rosewood"
            >
              <Mail className="h-4 w-4 text-rosewood" aria-hidden="true" />
              <span>{brandContact.email}</span>
            </a>
          </li>
          <li className="inline-flex items-center gap-2.5 py-1">
            <MapPin className="h-4 w-4 text-rosewood" aria-hidden="true" />
            <span>{brandContact.location}</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
