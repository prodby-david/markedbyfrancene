import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { fetchCurrentUser, logoutUser } from '../../api/auth.api';
import { syncAuthSession } from '../../api/queryClient';
import { authQueryKeys } from '../../api/queryKeys';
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
  return useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      notifyInfo('Signed out', 'Your session has been closed.');
    },
    onError: (error) => {
      notifyApiError(
        'Unable to sign out',
        error,
        'Please refresh and try again.',
      );
    },
  });
}

export function useSignOut(): {
  signOut: () => Promise<void>;
  isSigningOut: boolean;
} {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logoutMutation = useLogoutMutation();
  const { mutateAsync, isPending } = logoutMutation;

  const signOut = useCallback(async () => {
    try {
      await mutateAsync();
      void navigate('/login', { replace: true, state: null });
      syncAuthSession(queryClient, null);
    } catch {
      return;
    }
  }, [mutateAsync, navigate, queryClient]);

  return {
    signOut,
    isSigningOut: isPending,
  };
}
