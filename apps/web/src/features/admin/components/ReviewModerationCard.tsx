import { Eye, EyeOff } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { PortalButton } from '../../../components/ui/PortalButton';
import { StarRating } from '../../../components/ui/StarRating';
import { formatManilaDateTime } from '../../../lib/datetime';
import type { ReviewModerationCardProps } from '../types/adminFeature.types';
import { ClientMonogram } from './ClientMonogram';

export function ReviewModerationCard({
  review,
  isUpdating,
  onTogglePublish,
}: ReviewModerationCardProps) {
  return (
    <article className="flex min-w-0 flex-col justify-between rounded-lg border border-border-warm/85 bg-cream p-4 sm:p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StarRating rating={review.rating} size="sm" />
          <Badge variant={review.is_published ? 'espresso' : 'champagne'}>
            {review.is_published ? 'Published' : 'Pending'}
          </Badge>
        </div>

        <blockquote className="mt-3.5 max-w-[62ch] font-sans text-sm leading-[1.6] text-pretty text-espresso">
          “{review.comment}”
        </blockquote>
      </div>

      <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-warm/75 pt-3.5">
        <div className="flex min-w-0 items-center gap-2.5 text-xs text-taupe">
          <ClientMonogram name={review.reviewer_name} size="sm" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-espresso">
                {review.reviewer_name}
              </span>
              <span aria-hidden="true">·</span>
              <span>{review.service_name}</span>
            </div>
            <p className="mt-0.5 tabular-nums">
              <span className="font-mono">{review.booking_reference}</span>
              {' · '}
              {formatManilaDateTime(review.created_at)}
            </p>
          </div>
        </div>

        <PortalButton
          variant={review.is_published ? 'secondary' : 'accent'}
          size="sm"
          disabled={isUpdating}
          onClick={() => onTogglePublish(review.id, !review.is_published)}
        >
          {review.is_published ? (
            <>
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Publish</span>
            </>
          )}
        </PortalButton>
      </footer>
    </article>
  );
}
