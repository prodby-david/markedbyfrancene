import { motion } from 'motion/react';
import { Reveal } from '../../../components/motion/Reveal';
import { Badge } from '../../../components/ui/Badge';
import { Container } from '../../../components/ui/Container';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Skeleton } from '../../../components/ui/Skeleton';
import { StarRating } from '../../../components/ui/StarRating';
import { formatManilaDate } from '../../../lib/datetime';
import { cardHoverLift, quickTransition } from '../../../lib/motion';
import type { TestimonialsPreviewSectionProps } from '../types/landing.types';

export function TestimonialsPreviewSection({
  reviews,
  isLoading,
  isError,
  onRetry,
}: TestimonialsPreviewSectionProps) {
  return (
    <section
      id="lovenotes"
      className="bg-espresso py-20 text-cream sm:py-28"
    >
      <Container>
        <Reveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[58ch]">
            <h2 className="font-display text-[clamp(2.75rem,5.5vw,4.5rem)] font-normal italic leading-[0.98] tracking-[-0.02em] text-cream">
              love notes from our clients
            </h2>
            <p className="mt-4 text-base leading-[1.7] tracking-[0.01em] text-cream/85">
              Every beauty experience should leave you feeling confident, beautiful,
              and cared for. Here’s what our clients have to say about their
              experience with Marked by Francene.
            </p>
          </div>
          {!isLoading && !isError && reviews.length > 0 && (
            <p className="shrink-0 text-xs font-medium uppercase tracking-[0.14em] text-champagne">
              Swipe to see more love notes!
            </p>
          )}
        </Reveal>

        {isError ? (
          <div className="mt-8">
            <EmptyState
              tone="dark"
              title="Unable to load love notes"
              description="We could not retrieve verified client testimonials right now."
              actionLabel="Retry"
              onAction={onRetry}
            />
          </div>
        ) : isLoading ? (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-52 w-full bg-cream/15" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              tone="dark"
              title="No love notes yet"
              description="Verified client testimonials will appear here once completed appointments are reviewed."
            />
          </div>
        ) : (
          <div
            role="region"
            aria-label="Client love notes carousel"
            className="mt-8 flex gap-5 overflow-x-auto pb-4 pt-2 snap-x snap-mandatory"
          >
            {reviews.map((review) => (
              <motion.article
                key={review.id}
                whileHover={cardHoverLift}
                transition={quickTransition}
                className="flex w-[310px] shrink-0 snap-start flex-col justify-between rounded-md bg-cream p-7 text-espresso sm:w-[420px]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <StarRating rating={review.rating} size="sm" />
                    <Badge variant="sand">{review.service_name}</Badge>
                  </div>
                  <blockquote className="mt-5 font-display text-xl font-normal italic leading-snug text-espresso sm:text-2xl">
                    “{review.comment}”
                  </blockquote>
                </div>
                <footer className="mt-6 flex items-center justify-between border-t border-border-warm pt-3.5 text-xs text-taupe">
                  <span className="font-semibold text-espresso">
                    {review.reviewer_name}
                  </span>
                  <time dateTime={review.created_at} className="tabular-nums">
                    {formatManilaDate(review.created_at)}
                  </time>
                </footer>
              </motion.article>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
