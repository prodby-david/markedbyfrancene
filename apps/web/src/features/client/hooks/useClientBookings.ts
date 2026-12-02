import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  attachBookingInspo,
  cancelClientBooking,
  createClientBooking,
  deleteBookingInspo,
  fetchClientBooking,
  fetchClientBookings,
  fetchDepositProofViewUrl,
  presignBookingInspo,
  presignDepositProof,
  rescheduleClientBooking,
  submitBookingReview,
  submitDepositProof,
  uploadFileToPresignedUrl,
} from '../../../api/clientPortal.api';
import { catalogQueryKeys, clientQueryKeys } from '../../../api/queryKeys';
import { useAuthUser } from '../../../hooks/useAuthUser';
import { notifyApiError, notifyInfo, notifySuccess } from '../../../lib/toast';
import type {
  ClientCancelPayload,
  ClientReschedulePayload,
  PresignUploadRequest,
  PresignUploadResponse,
  SubmitReviewPayload,
} from '../../../types/client.types';

async function presignAndUploadFile(
  file: File,
  requestPresign: (
    payload: PresignUploadRequest,
  ) => Promise<PresignUploadResponse>,
) {
  const presign = await requestPresign({
    file_name: file.name,
    mime_type: file.type,
    file_size_bytes: file.size,
  });
  await uploadFileToPresignedUrl(presign, file);
  return {
    object_key: presign.object_key,
    mime_type: file.type,
    file_size_bytes: file.size,
  };
}

export function useClientBookingsQuery() {
  const { data: user } = useAuthUser();

  return useQuery({
    queryKey: clientQueryKeys.bookings(),
    queryFn: ({ signal }) => fetchClientBookings(signal),
    enabled: user?.role === 'client',
    retry: false,
    staleTime: 15_000,
  });
}

export function useClientBookingDetailQuery(bookingId: string | null) {
  const { data: user } = useAuthUser();

  return useQuery({
    queryKey: clientQueryKeys.bookingDetail(bookingId ?? ''),
    queryFn: ({ signal }) =>
      bookingId
        ? fetchClientBooking(bookingId, signal)
        : Promise.reject(new Error('Booking ID is required.')),
    enabled: user?.role === 'client' && Boolean(bookingId),
    retry: false,
    staleTime: 10_000,
  });
}

export function useClientBookingMutations() {
  const queryClient = useQueryClient();

  const invalidateBookingQueries = async (
    bookingId?: string,
    extraKeys: ReadonlyArray<readonly unknown[]> = [],
  ) => {
    const keys: Array<readonly unknown[]> = [
      clientQueryKeys.bookingsPrefix,
      ...extraKeys,
    ];
    if (bookingId) {
      keys.push(clientQueryKeys.bookingDetail(bookingId));
    }
    await Promise.all(
      keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    );
  };

  const createBookingMutation = useMutation({
    mutationFn: createClientBooking,
    onSuccess: async (booking) => {
      notifySuccess(
        'Booking hold created',
        `Reference ${booking.reference_code} is held for downpayment upload.`,
      );
      await invalidateBookingQueries(booking.id, [
        catalogQueryKeys.availabilityPrefix,
      ]);
    },
  });

  const rescheduleBookingMutation = useMutation({
    mutationFn: ({
      bookingId,
      payload,
    }: {
      bookingId: string;
      payload: ClientReschedulePayload;
    }) => rescheduleClientBooking(bookingId, payload),
    onSuccess: async (booking) => {
      notifySuccess(
        'Booking rescheduled',
        `${booking.reference_code} moved to your new Asia/Manila slot.`,
      );
      await invalidateBookingQueries(booking.id, [
        catalogQueryKeys.availabilityPrefix,
      ]);
    },
    onError: (error) =>
      notifyApiError(
        'Unable to reschedule booking',
        error,
        'Please choose another available slot.',
      ),
  });

  const cancelBookingMutation = useMutation({
    mutationFn: ({
      bookingId,
      payload,
    }: {
      bookingId: string;
      payload: ClientCancelPayload;
    }) => cancelClientBooking(bookingId, payload),
    onSuccess: async (booking) => {
      notifyInfo(
        'Booking cancelled',
        `${booking.reference_code} was cancelled and the slot has been released.`,
      );
      await invalidateBookingQueries(booking.id, [
        catalogQueryKeys.availabilityPrefix,
      ]);
    },
    onError: (error) =>
      notifyApiError(
        'Unable to cancel booking',
        error,
        'Please check the cancellation cutoff window.',
      ),
  });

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
      await invalidateBookingQueries(variables.bookingId, [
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
    mutationFn: fetchDepositProofViewUrl,
    onSuccess: ({ url }) => {
      window.open(url, '_blank', 'noopener,noreferrer');
    },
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
      await invalidateBookingQueries(variables.bookingId);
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
    onSuccess: async (_data, variables) => {
      notifyInfo('Inspiration photo removed');
      await invalidateBookingQueries(variables.bookingId);
    },
    onError: (error) => notifyApiError('Unable to remove photo', error),
  });

  const submitReviewMutation = useMutation({
    mutationFn: ({
      bookingId,
      payload,
    }: {
      bookingId: string;
      payload: SubmitReviewPayload;
    }) => submitBookingReview(bookingId, payload),
    onSuccess: async (_review, variables) => {
      notifySuccess(
        'Review submitted',
        'Thank you for sharing feedback from your completed session.',
      );
      await invalidateBookingQueries(variables.bookingId, [
        catalogQueryKeys.reviewsPrefix,
      ]);
    },
    onError: (error) =>
      notifyApiError(
        'Unable to submit review',
        error,
        'Please check your rating and commentary.',
      ),
  });

  const isMutating =
    createBookingMutation.isPending ||
    rescheduleBookingMutation.isPending ||
    cancelBookingMutation.isPending ||
    uploadDepositProofMutation.isPending ||
    openDepositReceiptMutation.isPending ||
    attachInspoMutation.isPending ||
    deleteInspoMutation.isPending ||
    submitReviewMutation.isPending;

  return {
    createBookingMutation,
    rescheduleBookingMutation,
    cancelBookingMutation,
    uploadDepositProofMutation,
    openDepositReceiptMutation,
    attachInspoMutation,
    deleteInspoMutation,
    submitReviewMutation,
    isMutating,
  };
}
