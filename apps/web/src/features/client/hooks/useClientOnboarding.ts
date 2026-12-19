import { useCallback, useState } from 'react';
import type { UseClientOnboardingResult } from '../types/clientFeature.types';

const STORAGE_PREFIX = 'mbf:client-onboarding-dismissed:v1:';

function readDismissedState(userId?: string): boolean {
  if (!userId || typeof window === 'undefined') {
    return false;
  }
  try {
    return window.localStorage.getItem(`${STORAGE_PREFIX}${userId}`) === '1';
  } catch {
    return false;
  }
}

function writeDismissedState(userId: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${userId}`, '1');
  } catch {
    return;
  }
}

export function useClientOnboarding(userId?: string): UseClientOnboardingResult {
  const [dismissedForUser, setDismissedForUser] = useState<string | null>(null);

  const isDismissed =
    Boolean(userId) &&
    (dismissedForUser === userId || readDismissedState(userId));

  const dismiss = useCallback(() => {
    if (!userId) {
      return;
    }
    writeDismissedState(userId);
    setDismissedForUser(userId);
  }, [userId]);

  return {
    isDismissed,
    dismiss,
  };
}
