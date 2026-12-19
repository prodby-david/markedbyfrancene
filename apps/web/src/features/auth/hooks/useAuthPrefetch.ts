import { useEffect } from 'react';
import { ensureCsrfCookie } from '../../../api/client';
import { preloadClientEntryChunks } from '../../../routes/postAuth';
import type { UseAuthPrefetchOptions } from '../types/auth.types';

export function useAuthPrefetch(options?: UseAuthPrefetchOptions): void {
  const preloadClientPortal = Boolean(options?.preloadClientPortal);

  useEffect(() => {
    void ensureCsrfCookie().catch(() => undefined);
    if (preloadClientPortal) {
      preloadClientEntryChunks();
    }
  }, [preloadClientPortal]);
}
