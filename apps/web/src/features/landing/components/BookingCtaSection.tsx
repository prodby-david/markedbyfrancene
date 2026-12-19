import { Reveal } from '../../../shared/motion/Reveal';
import { ButtonLink } from '../../../shared/ui/Button';
import { Container } from '../../../shared/ui/Container';
import { PortraitImageFrame } from './PortraitImageFrame';

export function BookingCtaSection() {
  return (
    <section className="bg-espresso py-20 text-cream sm:py-28">
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal variant="curtain">
              <PortraitImageFrame
                src="/images/1.jpg"
                alt="Special occasion hair and makeup artistry by Marked by Francene"
                containerClassName="bg-cream/10"
              />
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:col-span-7">
            <h2 className="font-display text-[clamp(2.5rem,4.8vw,4rem)] font-normal italic leading-[1.04] tracking-[-0.02em] text-cream">
              your special occasion deserves a look you’ll love.
            </h2>
            <p className="mt-5 max-w-[52ch] text-base font-normal leading-[1.5] text-cream/90">
              Ready to get glammed up? Let’s plan your hair and makeup look for
              your next special occasion.
            </p>

            <div className="mt-9 grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
              <ButtonLink
                to="/book"
                variant="rosewood"
                size="lg"
                fullWidth
              >
                BOOK YOUR APPOINTMENT
              </ButtonLink>
              <ButtonLink
                to="/services"
                variant="outlineLight"
                size="lg"
                fullWidth
              >
                INQUIRE ABOUT SERVICES
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
