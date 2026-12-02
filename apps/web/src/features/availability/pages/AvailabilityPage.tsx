import { Reveal } from '../../../components/motion/Reveal';
import { Container } from '../../../components/ui/Container';
import { AvailabilityCalendar } from '../components/AvailabilityCalendar';
import { BookingRemindersPanel } from '../components/BookingRemindersPanel';

export function AvailabilityPage() {
  return (
    <section
      id="availability"
      className="bg-espresso py-20 text-cream sm:py-28"
    >
      <Container>
        <Reveal mountImmediate className="text-center">
          <h1 className="font-display text-[clamp(2.75rem,5.5vw,4.5rem)] font-normal italic leading-[0.98] tracking-[-0.02em] text-cream">
            check my availability
          </h1>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 items-start gap-8 rounded-md border-t-2 border-t-champagne bg-cream p-6 text-espresso sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
          <AvailabilityCalendar />
          <BookingRemindersPanel />
        </div>
      </Container>
    </section>
  );
}
