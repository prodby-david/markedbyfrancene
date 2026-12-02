import { useCallback, useEffect, useRef, useState } from 'react';
import { notifyError, notifySuccess } from '../lib/toast';

export function useCopyToClipboard(resetDelayMs = 1800) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copyValue = useCallback(
    async (key: string, value: string) => {
      try {
        await navigator.clipboard.writeText(value);
        setCopiedKey(key);
        notifySuccess('Copied to clipboard', value);
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          setCopiedKey(null);
        }, resetDelayMs);
      } catch {
        setCopiedKey(null);
        notifyError('Unable to copy', 'Copy the value manually from the screen.');
      }
    },
    [resetDelayMs],
  );

  return { copiedKey, copyValue };
}
