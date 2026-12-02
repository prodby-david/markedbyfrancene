import { useReviewsQuery } from '../../../hooks/useReviewsQuery';
import { BookingCtaSection } from '../components/BookingCtaSection';
import { FaqAndContactSection } from '../components/FaqAndContactSection';
import { FeaturedLooksSection } from '../components/FeaturedLooksSection';
import { HeroSection } from '../components/HeroSection';
import { StatsStripSection } from '../components/StatsStripSection';
import { BookingJourneySection } from '../components/BookingJourneySection';
import { TestimonialsPreviewSection } from '../components/TestimonialsPreviewSection';

export function LandingPage() {
  const { data, isLoading, isError, refetch } = useReviewsQuery();

  return (
    <>
      <HeroSection />
      <StatsStripSection />
      <TestimonialsPreviewSection
        reviews={data?.reviews ?? []}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => {
          void refetch();
        }}
      />
      <FeaturedLooksSection />
      <BookingJourneySection />
      <BookingCtaSection />
      <FaqAndContactSection />
    </>
  );
}
