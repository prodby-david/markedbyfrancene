import { useMemo } from 'react';
import type { VerifiedReview } from '../../../types/catalog.types';
import type { RatingDistributionRow } from '../types/reviewsFeature.types';

export function useReviewsBreakdown(reviews: VerifiedReview[] | undefined) {
  const sortedReviews = useMemo(() => {
    if (!reviews || reviews.length === 0) {
      return [];
    }
    return [...reviews].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }, [reviews]);

  const distribution = useMemo<RatingDistributionRow[]>(() => {
    const list = reviews ?? [];
    const total = list.length;
    return [5, 4, 3, 2, 1].map((stars) => {
      const count = list.filter((item) => item.rating === stars).length;
      const percentage = total === 0 ? 0 : Math.round((count / total) * 100);
      return { stars, count, percentage };
    });
  }, [reviews]);

  return {
    sortedReviews,
    distribution,
  };
}
