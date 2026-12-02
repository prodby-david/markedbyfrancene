import { Award, Check, Copy } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { PortalButton } from '../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { useCopyToClipboard } from '../../../hooks/useCopyToClipboard';
import { cn } from '../../../lib/cn';
import {
  formatLoyaltyCouponDiscount,
  getMilestoneProgress,
} from '../../../lib/loyalty';
import type { ClientLoyaltySummary } from '../../../types/admin.types';
import type {
  LoyaltyClientListProps,
  LoyaltySegmentBarProps,
} from '../types/adminFeature.types';
import { ClientMonogram } from './ClientMonogram';

function LoyaltySegmentBar({
  completed,
  threshold,
  segmentCount,
  label,
}: LoyaltySegmentBarProps) {
  const { filledCount: scaledFilled } = getMilestoneProgress(
    completed,
    threshold,
    segmentCount,
  );

  return (
    <div
      className="flex items-center gap-2"
      aria-label={`${completed} completed sessions`}
    >
      <div className="flex items-center gap-1" aria-hidden="true">
        {Array.from({ length: segmentCount }, (_, idx) => (
          <span
            key={idx}
            className={cn(
              'h-1.5 w-4 rounded-full',
              idx < scaledFilled
                ? 'bg-rosewood'
                : 'border border-border-warm bg-sand',
            )}
          />
        ))}
      </div>
      <span className="text-xs font-semibold text-espresso tabular-nums">
        {label}
      </span>
    </div>
  );
}

export function LoyaltyClientList({
  clients,
  policy,
  isMutating,
  onIssueCoupon,
}: LoyaltyClientListProps) {
  const { copiedKey, copyValue } = useCopyToClipboard();
  const threshold = Math.max(1, policy.required_completed_bookings);
  const segmentCount = Math.min(threshold, 8);

  const handleIssue = async (client: ClientLoyaltySummary) => {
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
    <div>
      {clients.length === 0 ? (
        <PortalEmptyState
          compact
          framed={false}
          icon={<Award className="h-4 w-4" aria-hidden="true" />}
          title="No returning clients yet"
          description="Clients appear here automatically as you mark their appointments finished."
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto lg:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border-warm/75 bg-cream text-xs font-medium text-taupe">
              <th scope="col" className="whitespace-nowrap py-3 pl-5 pr-4">
                Client
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">
                Completed visits
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">
                Reward status
              </th>
              <th
                scope="col"
                className="whitespace-nowrap py-3 pl-4 pr-5 text-right"
              >
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-warm/70">
            {clients.map((client) => (
              <tr
                key={client.client_email}
                className="transition-colors hover:bg-sand/25"
              >
                <td className="py-3.5 pl-5 pr-4 align-middle">
                  <div className="flex items-center gap-3">
                    <ClientMonogram name={client.client_name} size="md" />
                    <div className="min-w-0">
                      <p className="font-semibold text-espresso">
                        {client.client_name}
                      </p>
                      <p className="text-xs text-taupe">
                        {client.client_email}
                      </p>
                      <p className="text-xs text-taupe tabular-nums">
                        {client.client_phone}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 align-middle">
                  <LoyaltySegmentBar
                    completed={client.completed_bookings_count}
                    threshold={threshold}
                    segmentCount={segmentCount}
                    label={`${client.completed_bookings_count} total`}
                  />
                  <p className="mt-1 text-xs text-taupe tabular-nums">
                    {client.remaining_to_next_reward === 0
                      ? 'Milestone reached'
                      : `${client.remaining_to_next_reward} ${client.remaining_to_next_reward === 1 ? 'session' : 'sessions'} to visit ${client.next_milestone_at}`}
                  </p>
                </td>
                <td className="px-4 py-3.5 align-middle">
                  {client.unclaimed_rewards_count > 0 ? (
                    <Badge variant="rosewood">
                      {client.unclaimed_rewards_count}{' '}
                      {client.unclaimed_rewards_count === 1
                        ? 'reward ready'
                        : 'rewards ready'}
                    </Badge>
                  ) : client.active_coupon ? (
                    <div className="space-y-0.5">
                      <Badge variant="espresso">Active coupon</Badge>
                      <p className="font-mono text-xs font-semibold text-espresso tabular-nums">
                        {client.active_coupon.code}
                      </p>
                      <p className="text-xs text-taupe">
                        {formatLoyaltyCouponDiscount(client.active_coupon)}
                      </p>
                    </div>
                  ) : (
                    <Badge variant="sand">In progress</Badge>
                  )}
                </td>
                <td className="py-3.5 pl-4 pr-5 text-right align-middle">
                  {client.unclaimed_rewards_count > 0 ? (
                    <PortalButton
                      variant="accent"
                      size="sm"
                      disabled={isMutating}
                      onClick={() => {
                        void handleIssue(client);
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
                  ) : (
                    <span className="text-xs text-taupe tabular-nums">
                      {client.remaining_to_next_reward} away
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-border-warm lg:hidden">
        {clients.map((client) => (
          <li key={client.client_email} className="space-y-3 px-4 py-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <ClientMonogram name={client.client_name} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-espresso">
                    {client.client_name}
                  </p>
                  <p className="truncate text-xs text-taupe">
                    {client.client_email}
                  </p>
                </div>
              </div>
              {client.unclaimed_rewards_count > 0 ? (
                <Badge variant="rosewood">Reward ready</Badge>
              ) : client.active_coupon ? (
                <Badge variant="espresso">Active coupon</Badge>
              ) : (
                <Badge variant="sand">In progress</Badge>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <LoyaltySegmentBar
                  completed={client.completed_bookings_count}
                  threshold={threshold}
                  segmentCount={segmentCount}
                  label={`${client.completed_bookings_count} completed`}
                />
                <p className="mt-1 text-xs text-taupe tabular-nums">
                  {client.active_coupon
                    ? `${client.active_coupon.code}, ${formatLoyaltyCouponDiscount(client.active_coupon)}`
                    : `${client.remaining_to_next_reward} away from visit ${client.next_milestone_at}`}
                </p>
              </div>

              {client.unclaimed_rewards_count > 0 ? (
                <PortalButton
                  variant="accent"
                  size="sm"
                  disabled={isMutating}
                  onClick={() => {
                    void handleIssue(client);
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
                  {copiedKey === client.active_coupon.code
                    ? 'Copied'
                    : 'Copy code'}
                </PortalButton>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
        </>
      )}
    </div>
  );
}
