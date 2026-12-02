import type { LoyaltyCoupon } from '../types/booking.types';
import { formatPhpFromCentavos } from './currency';

export function formatLoyaltyCouponDiscount(coupon: LoyaltyCoupon): string {
  if (
    coupon.discount_type === 'fixed_centavos' &&
    coupon.discount_amount_centavos !== null
  ) {
    return `${formatPhpFromCentavos(coupon.discount_amount_centavos)} off`;
  }
  if (
    coupon.discount_type === 'percentage' &&
    coupon.discount_percentage !== null
  ) {
    return `${coupon.discount_percentage}% off`;
  }
  return 'Repeat-client reward';
}

export function getMilestoneProgress(
  completed: number,
  threshold: number,
  maxSegments: number,
): { segmentCount: number; filledCount: number } {
  const safeThreshold = Math.max(1, threshold);
  const segmentCount = Math.min(safeThreshold, Math.max(1, Math.trunc(maxSegments)));
  const filled =
    completed <= 0
      ? 0
      : completed % safeThreshold === 0
        ? safeThreshold
        : completed % safeThreshold;
  const filledCount =
    safeThreshold <= segmentCount
      ? filled
      : Math.round((filled / safeThreshold) * segmentCount);
  return { segmentCount, filledCount };
}
