import { Reveal } from '../../../components/motion/Reveal';
import { ButtonLink } from '../../../components/ui/Button';
import { Container } from '../../../components/ui/Container';

export function BookingCtaSection() {
  return (
    <section className="bg-espresso py-20 text-cream sm:py-28">
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal variant="curtain">
              <div className="group aspect-[4/5] w-full overflow-hidden rounded-md bg-cream/10">
                <img
                  src="/images/look-editorial.jpg"
                  alt="Special occasion beauty look by Marked by Francene"
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:col-span-7">
            <h2 className="font-display text-[clamp(2.5rem,4.8vw,4rem)] font-normal italic leading-[1.04] tracking-[-0.02em] text-cream">
              your special occasion deserves a look you’ll love.
            </h2>
            <p className="mt-6 max-w-[52ch] text-base leading-[1.7] tracking-[0.01em] text-cream/85">
              Ready to get glammed up? Let’s plan your hair and makeup look for
              your next special occasion.
            </p>

            <div className="mt-9 grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
              <ButtonLink
                to="/login"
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
