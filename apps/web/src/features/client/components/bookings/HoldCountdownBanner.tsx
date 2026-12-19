import { useHoldCountdown } from '../../hooks/useHoldCountdown';
import type { HoldCountdownBannerProps } from '../../types/clientFeature.types';

export function HoldCountdownBanner({
  holdExpiresAt,
  variant,
}: HoldCountdownBannerProps) {
  const countdown = useHoldCountdown(holdExpiresAt);

  if (!countdown.label) {
    return null;
  }

  if (variant === 'priority') {
    return (
      <div className="rounded-md bg-blush-100/75 px-3.5 py-2.5 text-xs text-rosewood tabular-nums">
        <span className="font-semibold">
          {countdown.isExpired
            ? 'Reservation hold window expired.'
            : `Upload deposit receipt within ${countdown.label} to keep this slot locked.`}
        </span>
      </div>
    );
  }

  return (
    <p className="rounded-md bg-blush-100/75 px-3.5 py-2 text-xs font-semibold text-rosewood tabular-nums">
      {countdown.isExpired
        ? 'Hold window expired.'
        : `Temporary hold expires in ${countdown.label}`}
    </p>
  );
}
