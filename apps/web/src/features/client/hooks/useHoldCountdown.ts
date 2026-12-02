import { useEffect, useState } from 'react';
import { formatHoldRemaining } from '../utils/clientBookings';

export function useHoldCountdown(holdExpiresAt: string | null) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!holdExpiresAt) {
      return;
    }
    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [holdExpiresAt]);

  return formatHoldRemaining(holdExpiresAt, nowMs);
}
