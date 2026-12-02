import type {
  ReviewsSummary,
  VerifiedReview,
} from '../../../types/catalog.types';

export interface RatingDistributionRow {
  stars: number;
  count: number;
  percentage: number;
}

export interface RatingSummaryCardProps {
  summary: ReviewsSummary;
  distribution: RatingDistributionRow[];
}

export interface ReviewCardProps {
  review: VerifiedReview;
}
