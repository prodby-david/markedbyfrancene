import { QueryClient } from '@tanstack/react-query';
import type { AuthUser } from '../types/api.types';
import { adminQueryKeys, authQueryKeys, clientQueryKeys } from './queryKeys';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function syncAuthSession(
  client: QueryClient,
  user: AuthUser | null,
): void {
  client.removeQueries({ queryKey: adminQueryKeys.root });
  client.removeQueries({ queryKey: clientQueryKeys.root });
  client.setQueryData(authQueryKeys.user, user);
}
