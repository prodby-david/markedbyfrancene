import { Award } from 'lucide-react';
import { PortalButton, PortalButtonLink } from '../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { useCopyToClipboard } from '../../../hooks/useCopyToClipboard';
import { cn } from '../../../lib/cn';
import {
  formatLoyaltyCouponDiscount,
  getMilestoneProgress,
} from '../../../lib/loyalty';
import type { ClientLoyaltySummary } from '../../../types/admin.types';
import type { OverviewLoyaltyCardProps } from '../types/adminFeature.types';
import { ClientMonogram } from './ClientMonogram';

export function OverviewLoyaltyCard({
  clients,
  requiredCompletedBookings,
  isMutating,
  isError = false,
  onRetry,
  onIssueCoupon,
}: OverviewLoyaltyCardProps) {
  const { copiedKey, copyValue } = useCopyToClipboard();
  const threshold = Math.max(1, requiredCompletedBookings);
  const highlightedClients = clients.slice(0, 4);

  const handleQuickIssue = async (client: ClientLoyaltySummary) => {
    try {
      await onIssueCoupon({
        client_email: client.client_email,
        client_name: client.client_name,
        client_phone: client.client_phone,
        milestone_number: Math.max(
          threshold,
          client.earned_milestones_count * threshold,
        ),
      });
    } catch {
      return;
    }
  };

  return (
    <section
      aria-label="Repeat-client loyalty pipeline"
      className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border-warm/75 bg-cream px-4 py-3 sm:px-5">
        <div>
          <h2 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
            Repeat-client loyalty
          </h2>
          <p className="mt-0.5 text-xs text-taupe tabular-nums">
            Every {threshold} completed sessions
          </p>
        </div>
        <PortalButtonLink to="/admin/loyalty" variant="quiet" size="sm">
          Manage all
        </PortalButtonLink>
      </div>

      {isError ? (
        <PortalEmptyState
          compact
          framed={false}
          icon={<Award className="h-4 w-4" aria-hidden="true" />}
          title="Can't load repeat clients right now"
          description="Check your internet connection and tap Try again."
          actionLabel={onRetry ? 'Try again' : undefined}
          onAction={onRetry}
        />
      ) : highlightedClients.length === 0 ? (
        <PortalEmptyState
          compact
          framed={false}
          icon={<Award className="h-4 w-4" aria-hidden="true" />}
          title="No repeat clients yet"
          description="Returning clients show up here automatically as they finish appointments with you."
          actionLabel="View loyalty rewards"
          actionTo="/admin/loyalty"
        />
      ) : (
        <ul className="divide-y divide-border-warm">
          {highlightedClients.map((client) => {
            const { segmentCount, filledCount } = getMilestoneProgress(
              client.completed_bookings_count,
              threshold,
              5,
            );

            return (
              <li
                key={client.client_email}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <ClientMonogram name={client.client_name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-espresso">
                      {client.client_name}
                    </p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <div
                        className="flex items-center gap-1"
                        aria-hidden="true"
                      >
                        {Array.from({ length: segmentCount }, (_, idx) => (
                          <span
                            key={idx}
                            className={cn(
                              'h-1.5 w-3.5 rounded-full',
                              idx < filledCount
                                ? 'bg-rosewood'
                                : 'bg-sand border border-border-warm',
                            )}
                          />
                        ))}
                      </div>
                      <span className="text-xs font-medium text-taupe tabular-nums">
                        {client.completed_bookings_count} visits
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {client.unclaimed_rewards_count > 0 ? (
                    <PortalButton
                      variant="accent"
                      size="sm"
                      disabled={isMutating}
                      onClick={() => {
                        void handleQuickIssue(client);
                      }}
                    >
                      Issue coupon
                    </PortalButton>
                  ) : client.active_coupon ? (
                    <PortalButton
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        if (client.active_coupon) {
                          void copyValue(
                            client.active_coupon.code,
                            client.active_coupon.code,
                          );
                        }
                      }}
                    >
                      {copiedKey === client.active_coupon.code ? (
                        <span>Copied</span>
                      ) : (
                        <span>
                          {formatLoyaltyCouponDiscount(client.active_coupon)}
                        </span>
                      )}
                    </PortalButton>
                  ) : (
                    <span className="text-xs text-taupe tabular-nums">
                      {client.remaining_to_next_reward} left
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
