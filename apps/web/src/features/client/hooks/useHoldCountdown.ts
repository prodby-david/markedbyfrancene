import { useEffect, useState } from 'react';
import { formatHoldRemaining } from '../utils/clientBookings';

export function useHoldCountdown(holdExpiresAt: string | null) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!holdExpiresAt) {
      return;
    }
    const expiresMs = new Date(holdExpiresAt).getTime();
    if (Number.isNaN(expiresMs)) {
      return;
    }
    if (Date.now() >= expiresMs) {
      const immediateId = window.setTimeout(() => setNowMs(Date.now()), 0);
      return () => {
        window.clearTimeout(immediateId);
      };
    }

    const syncId = window.setTimeout(() => setNowMs(Date.now()), 0);
    const intervalId = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      if (now >= expiresMs) {
        window.clearInterval(intervalId);
      }
    }, 1000);

    return () => {
      window.clearTimeout(syncId);
      window.clearInterval(intervalId);
    };
  }, [holdExpiresAt]);

  return formatHoldRemaining(holdExpiresAt, nowMs);
}
