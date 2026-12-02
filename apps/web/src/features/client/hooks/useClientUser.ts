import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  resendVerificationEmail,
  updateUserProfile,
} from '../../../api/clientPortal.api';
import { authQueryKeys } from '../../../api/queryKeys';
import { notifyApiError, notifySuccess } from '../../../lib/toast';
import { normalizePhone } from '../../../lib/validation';
import type { UpdateProfilePayload } from '../../../types/client.types';

export function useClientAccountMutations() {
  const queryClient = useQueryClient();

  const updateProfileMutation = useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      updateUserProfile({
        name: payload.name.trim(),
        phone: normalizePhone(payload.phone),
      }),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(authQueryKeys.user, updatedUser);
      notifySuccess('Profile updated', 'Your contact details are saved.');
    },
    onError: (error) =>
      notifyApiError(
        'Unable to update profile',
        error,
        'Please check your details and try again.',
      ),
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
