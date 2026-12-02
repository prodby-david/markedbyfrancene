import { Award, Check, Copy } from 'lucide-react';
import { PortalButton, PortalButtonLink } from '../../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../../components/ui/PortalEmptyState';
import { Skeleton } from '../../../../components/ui/Skeleton';
import { useCopyToClipboard } from '../../../../hooks/useCopyToClipboard';
import { cn } from '../../../../lib/cn';
import {
  formatLoyaltyCouponDiscount,
  getMilestoneProgress,
} from '../../../../lib/loyalty';
import type { ClientLoyaltySummaryCardProps } from '../../types/clientFeature.types';

export function ClientLoyaltySummaryCard({
  loyalty,
  isLoading,
  isError,
  onRetry,
}: ClientLoyaltySummaryCardProps) {
  const { copiedKey, copyValue } = useCopyToClipboard();
  const threshold = Math.max(1, loyalty?.policy.required_completed_bookings ?? 5);
  const completed = loyalty?.completed_bookings_count ?? 0;
  const { segmentCount, filledCount: scaledFilled } = getMilestoneProgress(
    completed,
    threshold,
    5,
  );

  return (
    <section
      aria-label="Repeat-client rewards"
      className="overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border-warm bg-sand/40 px-4 py-3">
        <div>
          <h2 className="font-sans text-sm font-semibold text-espresso">
            Repeat-client rewards
          </h2>
          <p className="text-xs text-taupe">
            Every {threshold} completed sessions
          </p>
        </div>
        <PortalButtonLink to="/loyalty" variant="secondary" size="sm">
          View all
        </PortalButtonLink>
      </div>

      {isLoading ? (
        <div className="space-y-3 p-4">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : isError || !loyalty ? (
        <PortalEmptyState
          compact
          framed={false}
          icon={<Award className="h-4 w-4" aria-hidden="true" />}
          title="Loyalty progress unavailable"
          description="Complete 5 makeup sessions to earn a repeat-client discount code."
          actionLabel={isError ? 'Retry' : 'Open rewards'}
          onAction={isError ? onRetry : undefined}
          actionTo={isError ? undefined : '/loyalty'}
        />
      ) : (
        <div className="space-y-4 p-4">
          <div>
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-medium text-espresso">
                {completed} completed {completed === 1 ? 'visit' : 'visits'}
              </span>
              <span className="text-taupe">
                {loyalty.remaining_to_next_reward === 0
                  ? 'Milestone reached'
                  : `${loyalty.remaining_to_next_reward} away from visit ${loyalty.next_milestone_at}`}
              </span>
            </div>
            <div
              className="mt-2.5 flex items-center gap-1.5"
              aria-hidden="true"
            >
              {Array.from({ length: segmentCount }, (_, idx) => (
                <span
                  key={idx}
                  className={cn(
                    'h-2 flex-1 rounded-full',
                    idx < scaledFilled
                      ? 'bg-rosewood'
                      : 'border border-border-warm bg-sand',
                  )}
                />
              ))}
            </div>
          </div>

          {loyalty.active_coupon ? (
            <div className="rounded-md bg-sand/55 p-3.5">
              <p className="text-xs font-medium text-espresso">
                Active discount coupon ({formatLoyaltyCouponDiscount(loyalty.active_coupon)})
              </p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-semibold text-rosewood tabular-nums">
                  {loyalty.active_coupon.code}
                </span>
                <PortalButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    if (loyalty.active_coupon) {
                      void copyValue(
                        loyalty.active_coupon.code,
                        loyalty.active_coupon.code,
                      );
                    }
                  }}
                >
                  {copiedKey === loyalty.active_coupon.code ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </PortalButton>
              </div>
            </div>
          ) : (
            <p className="rounded-md bg-sand/45 p-3 text-xs leading-relaxed text-taupe">
              Complete bookings smoothly to earn an automatic discount code at every fifth visit.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
