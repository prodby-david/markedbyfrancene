import { Award, Check, Copy, Ticket } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Skeleton } from '../../../components/ui/Skeleton';
import { useCopyToClipboard } from '../../../hooks/useCopyToClipboard';
import { cn } from '../../../lib/cn';
import { formatManilaDate } from '../../../lib/datetime';
import {
  formatLoyaltyCouponDiscount,
  getMilestoneProgress,
} from '../../../lib/loyalty';
import { PortalButton, PortalButtonLink } from '../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../components/ui/PortalPageHeader';
import { useClientLoyaltyQuery } from '../hooks/useClientLoyalty';

export function ClientLoyaltyPage() {
  const { data, isLoading, isError, refetch } = useClientLoyaltyQuery();
  const { copiedKey, copyValue } = useCopyToClipboard();

  const threshold = Math.max(1, data?.policy.required_completed_bookings ?? 5);
  const completed = data?.completed_bookings_count ?? 0;
  const { segmentCount, filledCount: scaledFilled } = getMilestoneProgress(
    completed,
    threshold,
    8,
  );

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Loyalty rewards"
        description="Earn automatic repeat-client discounts every fifth completed makeup appointment."
        actions={
          <PortalButtonLink to="/book" variant="primary" size="md">
            Book session
          </PortalButtonLink>
        }
      />

      {isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : isError || !data ? (
        <PortalEmptyState
          icon={<Award className="h-4 w-4" aria-hidden="true" />}
          title="Unable to load loyalty rewards right now"
          description="Once signed in with the client loyalty endpoint active, your visit count and issued discount codes appear here."
          actionLabel="Retry"
          onAction={() => {
            void refetch();
          }}
        />
      ) : (
        <>
          <section
            aria-label="Milestone progress"
            className="grid grid-cols-1 gap-6 rounded-lg border border-border-warm bg-cream p-5 lg:grid-cols-12"
          >
            <div className="space-y-3 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-sans text-sm font-semibold text-espresso">
                  Visit milestone progress
                </h2>
                <span className="text-xs font-medium text-taupe tabular-nums">
                  {completed} completed {completed === 1 ? 'visit' : 'visits'}
                </span>
              </div>

              <div className="flex items-center gap-2" aria-hidden="true">
                {Array.from({ length: segmentCount }, (_, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      'h-2.5 flex-1 rounded-full',
                      idx < scaledFilled
                        ? 'bg-rosewood'
                        : 'border border-border-warm bg-sand',
                    )}
                  />
                ))}
              </div>

              <p className="text-xs leading-relaxed text-taupe tabular-nums">
                {data.remaining_to_next_reward === 0
                  ? 'Milestone reached. A loyalty coupon is ready or active below.'
                  : `${data.remaining_to_next_reward} more completed ${data.remaining_to_next_reward === 1 ? 'session' : 'sessions'} to reach visit ${data.next_milestone_at}.`}
              </p>
            </div>

            <div className="rounded-md bg-sand/55 p-4 lg:col-span-5">
              {data.active_coupon ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-espresso">
                      Ready to redeem
                    </span>
                    <Badge variant="rosewood">
                      {formatLoyaltyCouponDiscount(data.active_coupon)}
                    </Badge>
                  </div>
                  <p className="font-mono text-base font-semibold text-espresso tabular-nums">
                    {data.active_coupon.code}
                  </p>
                  <p className="text-xs text-taupe tabular-nums">
                    Expires {formatManilaDate(data.active_coupon.expires_at)}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <PortalButton
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        if (data.active_coupon) {
                          void copyValue(
                            data.active_coupon.code,
                            data.active_coupon.code,
                          );
                        }
                      }}
                    >
                      {copiedKey === data.active_coupon.code ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy code</span>
                        </>
                      )}
                    </PortalButton>
                    <PortalButtonLink to="/book" variant="accent" size="sm">
                      Apply on new booking
                    </PortalButtonLink>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-espresso">
                    Repeat-client program rule
                  </p>
                  <p className="text-xs leading-relaxed text-taupe">
                    Every {threshold} completed sessions earns a discount code valid for {data.policy.validity_days} days.
                  </p>
                </div>
              )}
            </div>
          </section>

          <section
            aria-label="Issued loyalty coupons"
            className="overflow-hidden rounded-lg border border-border-warm bg-cream"
          >
            <div className="border-b border-border-warm bg-sand/40 px-5 py-3">
              <h2 className="font-sans text-sm font-semibold text-espresso">
                Your loyalty coupons ({data.coupons.length})
              </h2>
            </div>

            {data.coupons.length === 0 ? (
              <PortalEmptyState
                compact
                framed={false}
                icon={<Ticket className="h-4 w-4" aria-hidden="true" />}
                title="No loyalty coupons issued yet"
                description="Once a fifth completed session is recorded, your coupon code appears here automatically."
                actionLabel="Book session"
                actionTo="/book"
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-sand/25 text-xs font-medium text-taupe">
                      <th scope="col" className="py-3 pl-5 pr-4">
                        Code
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Reward
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Milestone
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Status
                      </th>
                      <th scope="col" className="py-3 pl-4 pr-5 text-right">
                        Expires
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {data.coupons.map((coupon) => (
                      <tr key={coupon.id} className="hover:bg-sand/30">
                        <td className="py-3 pl-5 pr-4 font-mono text-xs font-semibold text-espresso tabular-nums">
                          {coupon.code}
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-espresso">
                          {formatLoyaltyCouponDiscount(coupon)}
                        </td>
                        <td className="px-4 py-3 text-xs text-taupe tabular-nums">
                          Visit {coupon.milestone_number}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              coupon.status === 'active'
                                ? 'rosewood'
                                : coupon.status === 'redeemed'
                                  ? 'espresso'
                                  : 'sand'
                            }
                          >
                            {coupon.status.charAt(0).toUpperCase() +
                              coupon.status.slice(1)}
                          </Badge>
                        </td>
                        <td className="py-3 pl-4 pr-5 text-right text-xs text-taupe tabular-nums">
                          {formatManilaDate(coupon.expires_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
