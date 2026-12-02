import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchCurrentUser, logoutUser } from '../api/auth.api';
import { syncAuthSession } from '../api/queryClient';
import { authQueryKeys } from '../api/queryKeys';
import { notifyApiError, notifyInfo } from '../lib/toast';

export function useAuthUser() {
  return useQuery({
    queryKey: authQueryKeys.user,
    queryFn: ({ signal }) => fetchCurrentUser(signal),
    retry: false,
    staleTime: 5 * 60_000,
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      syncAuthSession(queryClient, null);
      notifyInfo('Signed out', 'Your session has been closed.');
    },
    onError: (error) =>
      notifyApiError(
        'Unable to sign out',
        error,
        'Please refresh and try again.',
      ),
  });
}
