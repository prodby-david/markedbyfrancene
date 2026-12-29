import axios from 'axios';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { isApiErrorStatus, isExpiredHoldConflict } from '../../../api/errors';
import { catalogQueryKeys, clientQueryKeys } from '../../../api/queryKeys';
import {
  notifyApiError,
  notifyError,
  waitForToastLead,
} from '../../../shared/lib/toast';
import type { ApiValidationErrorResponse } from '../../../shared/types/api.types';
import type { Service, ServiceAddon } from '../../../shared/types/catalog.types';
import type { ClientBooking } from '../../../shared/types/client.types';
import { buildCreateBookingPayload } from '../utils/clientBookingBuilder';
import { useClientBookingLifecycleMutations } from './useClientBookingLifecycleMutations';
import { useClientBookingMediaMutations } from './useClientBookingMediaMutations';

export function useClientBookingSubmission(input: {
  effectiveService: Service | null;
  availableAddons: readonly ServiceAddon[];
  addonQuantities: Readonly<Record<string, number>>;
  serviceAddress: string;
  selectedSlotUtc: string | null;
  clientNotes: string;
  estimatedOneWayFareCentavos: number | null;
  onHoldCreated: (booking: ClientBooking) => void;
  onActiveHoldConflict: () => void;
  onSlotConflict: () => void;
  onHoldCancelledOrExpired: () => void;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { createBookingMutation, cancelBookingMutation } =
    useClientBookingLifecycleMutations();
  const { uploadDepositProofMutation } = useClientBookingMediaMutations();
  const [isCreatingHold, setIsCreatingHold] = useState(false);

  const createHoldForPayment = async () => {
    if (
      !input.effectiveService ||
      !input.selectedSlotUtc ||
      isCreatingHold ||
      createBookingMutation.isPending
    ) {
      return;
    }

    setIsCreatingHold(true);
    try {
      const created = await createBookingMutation.mutateAsync(
        buildCreateBookingPayload({
          serviceId: input.effectiveService.id,
          availableAddons: input.availableAddons,
          addonQuantities: input.addonQuantities,
          serviceAddress: input.serviceAddress,
          startAtUtc: input.selectedSlotUtc,
          clientNotes: input.clientNotes,
          estimatedOneWayFareCentavos: input.estimatedOneWayFareCentavos,
        }),
      );
      input.onHoldCreated(created);
    } catch (error) {
      if (isApiErrorStatus(error, 409)) {
        const hasActiveHoldError =
          axios.isAxiosError<ApiValidationErrorResponse>(error) &&
          Boolean(error.response?.data?.errors?.active_hold);

        if (hasActiveHoldError) {
          await queryClient.invalidateQueries({
            queryKey: clientQueryKeys.bookingsPrefix,
          });
          input.onActiveHoldConflict();
          notifyError(
            'Active checkout hold in progress',
            'Complete or cancel your active unpaid checkout before starting another booking.',
          );
          return;
        }

        input.onSlotConflict();
        await queryClient.invalidateQueries({
          queryKey: catalogQueryKeys.availabilityPrefix,
        });
        notifyError(
          'Time slot just taken',
          'Pick another open time from the refreshed schedule.',
        );
        return;
      }

      notifyApiError(
        'Unable to lock slot for checkout',
        error,
        'Please review your selections and try again.',
      );
    } finally {
      setIsCreatingHold(false);
    }
  };

  const submitCheckoutDeposit = async (
    bookingId: string,
    payload: { file: File; paymentReference: string },
  ) => {
    const originPath = window.location.pathname;
    try {
      await uploadDepositProofMutation.mutateAsync({
        bookingId,
        file: payload.file,
        paymentReference: payload.paymentReference,
      });
    } catch (error) {
      if (isExpiredHoldConflict(error)) {
        input.onHoldCancelledOrExpired();
        return;
      }
      throw error;
    }
    await Promise.all([
      import('../pages/ClientBookingDetailPage'),
      waitForToastLead(),
    ]);
    if (window.location.pathname === originPath) {
      void navigate(`/bookings/${bookingId}`, { replace: true });
    }
  };

  const cancelCheckoutHold = async (bookingId: string) => {
    try {
      await cancelBookingMutation.mutateAsync({
        bookingId,
        payload: { reason: 'Cancelled during checkout to pick another slot' },
      });
      input.onHoldCancelledOrExpired();
    } catch (error) {
      if (isExpiredHoldConflict(error)) {
        input.onHoldCancelledOrExpired();
        return;
      }
      throw error;
    }
  };

  return {
    isCreatingHold: createBookingMutation.isPending || isCreatingHold,
    isSubmittingDeposit: uploadDepositProofMutation.isPending,
    isCancellingHold: cancelBookingMutation.isPending,
    createHoldForPayment,
    submitCheckoutDeposit,
    cancelCheckoutHold,
  };
}
