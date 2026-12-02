import type {
  AdminLoyaltyPayload,
  ClientLoyaltySummary,
} from '../../../types/admin.types';
import type { LoyaltyCouponStatus } from '../../../types/booking.types';
import type { BadgeVariant } from '../../../types/ui.types';

export function getCouponBadgeVariant(status: LoyaltyCouponStatus): BadgeVariant {
  switch (status) {
    case 'active':
      return 'espresso';
    case 'redeemed':
      return 'champagne';
    case 'revoked':
      return 'blush';
    default:
      return 'sand';
  }
}

export function findClientLoyaltyByEmail(
  loyalty: AdminLoyaltyPayload | null | undefined,
  email: string | undefined,
): ClientLoyaltySummary | null {
  if (!loyalty || !email) {
    return null;
  }
  const normalized = email.toLowerCase();
  return (
    loyalty.clients.find(
      (client) => client.client_email.toLowerCase() === normalized,
    ) ?? null
  );
}

export function getUnclaimedRewardsCount(
  loyalty: AdminLoyaltyPayload | null | undefined,
): number {
  return (
    loyalty?.clients.reduce(
      (sum, client) => sum + client.unclaimed_rewards_count,
      0,
    ) ?? 0
  );
}
