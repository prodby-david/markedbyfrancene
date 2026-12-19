import { useEffect } from 'react';

let activeLockCount = 0;
let savedOverflow = '';
let savedHtmlOverflow = '';

export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) {
      return undefined;
    }

    if (activeLockCount === 0) {
      savedOverflow = document.body.style.overflow;
      savedHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    }
    activeLockCount += 1;

    return () => {
      activeLockCount = Math.max(0, activeLockCount - 1);
      if (activeLockCount === 0) {
        document.body.style.overflow = savedOverflow;
        document.documentElement.style.overflow = savedHtmlOverflow;
        savedOverflow = '';
        savedHtmlOverflow = '';
      }
    };
  }, [locked]);
}
