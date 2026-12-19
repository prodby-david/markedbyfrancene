import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchDepositProofViewUrl } from '../../../api/bookingMedia.api';
import {
  attachBookingInspo,
  deleteBookingInspo,
  presignBookingInspo,
  presignDepositProof,
  submitDepositProof,
} from '../../../api/clientPortal.api';
import { catalogQueryKeys } from '../../../api/queryKeys';
import { openExternalUrlWithPreopen } from '../../../shared/lib/media';
import { notifyApiError, notifyInfo, notifySuccess } from '../../../shared/lib/toast';
import {
  applyOptimisticBookingUpdate,
  rollbackOptimisticBookingUpdate,
} from '../utils/clientBookingCache';
import { invalidateClientBookingQueries } from '../utils/clientBookings';
import { presignAndUploadFile } from '../utils/clientMediaUpload';

export function useClientBookingMediaMutations() {
  const queryClient = useQueryClient();

  const uploadDepositProofMutation = useMutation({
    mutationFn: async ({
      bookingId,
      file,
      paymentReference,
    }: {
      bookingId: string;
      file: File;
      paymentReference: string;
    }) => {
      const uploaded = await presignAndUploadFile(file, (payload) =>
        presignDepositProof(bookingId, payload),
      );
      return submitDepositProof(bookingId, {
        ...uploaded,
        payment_reference: paymentReference,
      });
    },
    onSuccess: async (_proof, variables) => {
      notifySuccess(
        'Deposit receipt submitted',
        'Deposit verification is now pending. You will be notified once approved.',
      );
      await invalidateClientBookingQueries(queryClient, variables.bookingId, [
        catalogQueryKeys.availabilityPrefix,
      ]);
    },
    onError: (error) =>
      notifyApiError(
        'Unable to upload deposit proof',
        error,
        'Check file type, size, and try again.',
      ),
  });

  const openDepositReceiptMutation = useMutation({
    mutationFn: (bookingId: string) =>
      openExternalUrlWithPreopen(async () => {
        const { url } = await fetchDepositProofViewUrl(bookingId);
        return url;
      }),
    onError: (error) =>
      notifyApiError(
        'Unable to open receipt',
        error,
        'Could not retrieve the private receipt link.',
      ),
  });

  const attachInspoMutation = useMutation({
    mutationFn: async ({
      bookingId,
      file,
      caption,
    }: {
      bookingId: string;
      file: File;
      caption: string | null;
    }) => {
      const uploaded = await presignAndUploadFile(file, (payload) =>
        presignBookingInspo(bookingId, payload),
      );
      return attachBookingInspo(bookingId, {
        ...uploaded,
        caption,
      });
    },
    onSuccess: async (_media, variables) => {
      notifySuccess('Inspiration photo added');
      await invalidateClientBookingQueries(queryClient, variables.bookingId);
    },
    onError: (error) =>
      notifyApiError(
        'Unable to upload inspiration photo',
        error,
        'Please verify the image file and try again.',
      ),
  });

  const deleteInspoMutation = useMutation({
    mutationFn: ({
      bookingId,
      mediaId,
    }: {
      bookingId: string;
      mediaId: string;
    }) => deleteBookingInspo(bookingId, mediaId),
    onMutate: ({ bookingId, mediaId }) =>
      applyOptimisticBookingUpdate(queryClient, bookingId, (booking) => ({
        ...booking,
        inspo_media: booking.inspo_media.filter((media) => media.id !== mediaId),
      })),
    onSuccess: () => {
      notifyInfo('Inspiration photo removed');
    },
    onError: (error, variables, context) => {
      rollbackOptimisticBookingUpdate(queryClient, variables.bookingId, context);
      notifyApiError('Unable to remove photo', error);
    },
    onSettled: async (_data, _error, variables) => {
      await invalidateClientBookingQueries(queryClient, variables.bookingId);
    },
  });

  return {
    uploadDepositProofMutation,
    openDepositReceiptMutation,
    attachInspoMutation,
    deleteInspoMutation,
    isMutating:
      uploadDepositProofMutation.isPending ||
      openDepositReceiptMutation.isPending ||
      attachInspoMutation.isPending ||
      deleteInspoMutation.isPending,
  };
}
