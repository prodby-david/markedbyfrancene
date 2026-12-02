import type { VerifiedReview } from '../../../types/catalog.types';

export interface BookingStepItem {
  title: string;
  description: string;
}

export interface ArtistStatItem {
  value: string;
  label: string;
}

export interface ReferenceLookCard {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
}

export interface FaqItem {
  id: string;
  number: string;
  question: string;
  answer: string;
  bullets?: readonly string[];
}

export interface TestimonialsPreviewSectionProps {
  reviews: VerifiedReview[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}
