import { Star } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { PortalButton } from '../../../../components/ui/PortalButton';
import { TextareaField } from '../../../../components/ui/TextareaField';
import { cn } from '../../../../lib/cn';
import { formatManilaDateTime } from '../../../../lib/datetime';
import type { BookingReviewPanelProps } from '../../types/clientFeature.types';
import { validateClientReview } from '../../utils/clientValidation';

export function BookingReviewPanel({
  booking,
  isMutating,
  onSubmitReview,
}: BookingReviewPanelProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  if (booking.status !== 'completed') {
    return null;
  }

  if (booking.review) {
    return (
      <div className="space-y-2 py-5">
        <h3 className="font-sans text-sm font-semibold text-espresso">
          Your verified review
        </h3>
        <div className="rounded-md bg-sand/50 p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-espresso tabular-nums">
              {booking.review.rating} / 5 stars
            </span>
            <span className="text-taupe">
              {booking.review.is_published
                ? 'Published on reviews page'
                : 'Awaiting artist review'}
            </span>
          </div>
          <p className="mt-2 leading-relaxed text-espresso">
            {booking.review.comment}
          </p>
          <p className="mt-2 text-taupe tabular-nums">
            Submitted {formatManilaDateTime(booking.review.created_at)}
          </p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = validateClientReview(rating, comment);
    if (error) {
      setValidationError(error);
      return;
    }
    setValidationError(null);
    try {
      await onSubmitReview({ rating, comment: comment.trim() });
    } catch {
      return;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 py-5">
      <div>
        <h3 className="font-sans text-sm font-semibold text-espresso">
          Share a verified review
        </h3>
        <p className="mt-0.5 text-xs text-taupe">
          Reviews from completed sessions help future clients pick the right look.
        </p>
      </div>

      <div className="flex items-center gap-1.5" role="group" aria-label="Star rating">
        {[1, 2, 3, 4, 5].map((starValue) => {
          const active = starValue <= rating;
          return (
            <button
              key={starValue}
              type="button"
              disabled={isMutating}
              onClick={() => setRating(starValue)}
              aria-label={`${starValue} ${starValue === 1 ? 'star' : 'stars'}`}
              aria-pressed={rating === starValue}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border-warm bg-cream transition-colors hover:border-rosewood active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
            >
              <Star
                className={cn(
                  'h-4 w-4',
                  active
                    ? 'fill-champagne text-champagne'
                    : 'fill-transparent text-taupe',
                )}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      <TextareaField
        id={`review-comment-${booking.id}`}
        label="Your commentary"
        rows={3}
        value={comment}
        disabled={isMutating}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Tell us about your makeup finish, wear time, and experience."
      />

      {validationError && (
        <p role="alert" className="text-xs font-medium text-rosewood">
          {validationError}
        </p>
      )}

      <PortalButton
        type="submit"
        variant="primary"
        size="sm"
        disabled={isMutating}
      >
        Submit verified review
      </PortalButton>
    </form>
  );
}
