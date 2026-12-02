import { Reveal } from '../../../components/motion/Reveal';
import { StaggerGroup } from '../../../components/motion/StaggerGroup';
import { StaggerItem } from '../../../components/motion/StaggerItem';
import { ButtonLink } from '../../../components/ui/Button';
import { Container } from '../../../components/ui/Container';
import { bookingJourneySteps } from '../data/landingContent';

export function BookingJourneySection() {
  return (
    <section
      id="booking"
      className="border-b border-border-warm bg-sand py-20 sm:py-28"
    >
      <Container>
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <Reveal>
              <h2 className="font-display text-[clamp(2.75rem,5.5vw,4.5rem)] font-normal italic leading-[0.98] tracking-[-0.02em] text-espresso">
                how booking works
              </h2>
              <p className="mt-6 max-w-[46ch] text-sm leading-[1.68] text-espresso/90">
                <strong className="font-semibold text-espresso">Important reminder:</strong>{' '}
                Filling out the booking form alone does not guarantee or confirm
                your appointment. Your booking will only be considered confirmed
                once the required down payment has been received and verified.
              </p>
              <div className="mt-8 max-w-sm">
                <ButtonLink
                  to="/login"
                  variant="primary"
                  size="lg"
                  fullWidth
                >
                  BOOK YOUR APPOINTMENT
                </ButtonLink>
              </div>
            </Reveal>
          </div>

          <StaggerGroup delay={0.08} className="lg:col-span-7">
            <ol className="divide-y divide-border-warm border-y border-border-warm">
              {bookingJourneySteps.map((item, index) => (
                <StaggerItem key={item.title}>
                  <li className="flex items-baseline gap-6 py-6 sm:py-7">
                    <span className="font-display text-3xl font-normal italic leading-none text-rosewood tabular-nums">
                      0{index + 1}.
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-sans text-base font-semibold tracking-[-0.01em] text-espresso">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 max-w-[54ch] text-sm leading-[1.68] text-taupe">
                        {item.description}
                      </p>
                    </div>
                  </li>
                </StaggerItem>
              ))}
            </ol>
          </StaggerGroup>
        </div>
      </Container>
    </section>
  );
}
