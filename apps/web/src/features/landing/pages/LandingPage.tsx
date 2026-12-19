import { BookingCtaSection } from '../components/BookingCtaSection';
import { BookingJourneySection } from '../components/BookingJourneySection';
import { FaqAndContactSection } from '../components/FaqAndContactSection';
import { FeaturedLooksSection } from '../components/FeaturedLooksSection';
import { HeroSection } from '../components/HeroSection';
import { StatsStripSection } from '../components/StatsStripSection';

export function LandingPage() {
  return (
    <>
      <HeroSection />
      <StatsStripSection />
      <FeaturedLooksSection />
      <BookingJourneySection />
      <FaqAndContactSection />
      <BookingCtaSection />
    </>
  );
}
