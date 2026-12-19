import { QueryClient } from '@tanstack/react-query';
import type { AuthUser } from '../shared/types/api.types';
import { adminQueryKeys, authQueryKeys, clientQueryKeys } from './queryKeys';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function clearPortalCaches(client: QueryClient): void {
  client.removeQueries({ queryKey: adminQueryKeys.root });
  client.removeQueries({ queryKey: clientQueryKeys.root });
}

export function syncAuthSession(
  client: QueryClient,
  user: AuthUser | null,
): void {
  clearPortalCaches(client);
  client.setQueryData(authQueryKeys.user, user);
}
