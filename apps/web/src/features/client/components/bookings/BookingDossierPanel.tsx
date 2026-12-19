import { useCallback, useEffect, useState } from 'react';
import type { BookingStatus } from '../../../../shared/types/booking.types';
import { useClientBookingLifecycleMutations } from '../../hooks/useClientBookingLifecycleMutations';
import { useClientBookingMediaMutations } from '../../hooks/useClientBookingMediaMutations';
import type {
  BookingDossierModalKey,
  BookingDossierPanelProps,
  BookingManagePanelMode,
} from '../../types/clientBookings.types';
import { isBookingDossierModalEligible } from '../../utils/clientBookings';
import { BookingDossierHeader } from './BookingDossierHeader';
import { BookingDossierPriceSummary } from './BookingDossierPriceSummary';
import { BookingInspoPanel } from './BookingInspoPanel';
import { BookingManagePanel } from './BookingManagePanel';
import { DepositProofPanel } from './DepositProofPanel';

export function BookingDossierPanel({
  booking,
  showDetailRouteLink = false,
  onNestedModalOpenChange,
}: BookingDossierPanelProps) {
  const [modalState, setModalState] = useState<{
    bookingId: string;
    bookingStatus: BookingStatus;
    modal: BookingDossierModalKey;
  } | null>(null);
  const lifecycleMutations = useClientBookingLifecycleMutations();
  const mediaMutations = useClientBookingMediaMutations();
  const isMutating =
    lifecycleMutations.isMutating || mediaMutations.isMutating;

  const effectiveModal =
    modalState !== null &&
    modalState.bookingId === booking.id &&
    modalState.bookingStatus === booking.status &&
    isBookingDossierModalEligible(modalState.modal, booking)
      ? modalState.modal
      : null;

  const setModal = useCallback(
    (nextModal: BookingDossierModalKey | null) => {
      if (
        nextModal === null ||
        !isBookingDossierModalEligible(nextModal, booking)
      ) {
        setModalState(null);
        return;
      }
      setModalState({
        bookingId: booking.id,
        bookingStatus: booking.status,
        modal: nextModal,
      });
    },
    [booking],
  );

  useEffect(() => {
    onNestedModalOpenChange?.(effectiveModal !== null);
    return () => {
      onNestedModalOpenChange?.(false);
    };
  }, [effectiveModal, onNestedModalOpenChange]);

  const managePanelMode: BookingManagePanelMode =
    effectiveModal === 'cancel' ? 'cancel' : 'idle';

  const handleManageModeChange = useCallback(
    (mode: BookingManagePanelMode) => {
      setModal(mode === 'idle' ? null : mode);
    },
    [setModal],
  );

  return (
    <div className="min-w-0 divide-y divide-border-warm">
      <BookingDossierHeader
        booking={booking}
        showDetailRouteLink={showDetailRouteLink}
      />

      <BookingDossierPriceSummary booking={booking} />

      <DepositProofPanel
        booking={booking}
        isMutating={isMutating}
        isModalOpen={effectiveModal === 'deposit'}
        onOpenModal={() => setModal('deposit')}
        onCloseModal={() => setModal(null)}
        onUploadProof={async ({ file, paymentReference }) => {
          await mediaMutations.uploadDepositProofMutation.mutateAsync({
            bookingId: booking.id,
            file,
            paymentReference,
          });
        }}
        onOpenReceipt={async () => {
          await mediaMutations.openDepositReceiptMutation.mutateAsync(
            booking.id,
          );
        }}
      />

      <BookingInspoPanel
        booking={booking}
        isMutating={isMutating}
        isModalOpen={effectiveModal === 'inspo'}
        onOpenModal={() => setModal('inspo')}
        onCloseModal={() => setModal(null)}
        onAttachInspo={async ({ file, caption }) => {
          await mediaMutations.attachInspoMutation.mutateAsync({
            bookingId: booking.id,
            file,
            caption,
          });
        }}
        onDeleteInspo={async (mediaId) => {
          await mediaMutations.deleteInspoMutation.mutateAsync({
            bookingId: booking.id,
            mediaId,
          });
        }}
      />

      <BookingManagePanel
        booking={booking}
        isMutating={isMutating}
        panelMode={managePanelMode}
        onChangeMode={handleManageModeChange}
        onCancel={async (reason) => {
          await lifecycleMutations.cancelBookingMutation.mutateAsync({
            bookingId: booking.id,
            payload: { reason },
          });
        }}
      />
    </div>
  );
}
