import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  resendVerificationEmail,
  updateUserProfile,
} from '../../../api/clientPortal.api';
import { isApiErrorStatus } from '../../../api/errors';
import { authQueryKeys } from '../../../api/queryKeys';
import { notifyApiError, notifySuccess } from '../../../shared/lib/toast';
import { sanitizeContactNumber } from '../../../shared/lib/validation';
import type { AuthUser } from '../../../shared/types/api.types';
import type { UpdateProfilePayload } from '../../../shared/types/client.types';

export function useClientAccountMutations() {
  const queryClient = useQueryClient();

  const updateProfileMutation = useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      updateUserProfile({
        name: payload.name.trim(),
        phone: sanitizeContactNumber(payload.phone),
      }),
    onMutate: async (payload: UpdateProfilePayload) => {
      await queryClient.cancelQueries({ queryKey: authQueryKeys.user });
      const previous = queryClient.getQueryData<AuthUser | null>(
        authQueryKeys.user,
      );
      if (previous) {
        queryClient.setQueryData<AuthUser>(authQueryKeys.user, {
          ...previous,
          name: payload.name.trim(),
          phone: sanitizeContactNumber(payload.phone),
        });
      }
      return { previous };
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(authQueryKeys.user, updatedUser);
      notifySuccess('Profile updated', 'Your contact details are saved.');
    },
    onError: (error, _variables, context) => {
      if (context?.previous !== undefined && !isApiErrorStatus(error, 401, 419)) {
        queryClient.setQueryData(authQueryKeys.user, context.previous);
      }
      notifyApiError(
        'Unable to update profile',
        error,
        'Please check your details and try again.',
      );
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: authQueryKeys.user });
    },
  });

  const resendVerificationMutation = useMutation({
    mutationFn: resendVerificationEmail,
    onSuccess: () => {
      notifySuccess(
        'Verification email sent',
        'Check your inbox for the verification link.',
      );
    },
    onError: (error) =>
      notifyApiError(
        'Unable to send verification email',
        error,
        'Please try again later.',
      ),
  });

  return {
    updateProfileMutation,
    resendVerificationMutation,
    isMutating:
      updateProfileMutation.isPending || resendVerificationMutation.isPending,
  };
}
