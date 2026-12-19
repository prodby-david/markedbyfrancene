import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import {
  formatPesoInputFromCentavos,
  formatPhpFromCentavos,
  parsePesosToCentavos,
} from '../../../../shared/lib/currency';
import type { AdminBooking } from '../../../../shared/types/admin.types';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalModal } from '../../../../shared/ui/PortalModal';
import { TextField } from '../../../../shared/ui/TextField';
import type { TravelFeeConfirmModalProps } from '../../types/adminBookings.types';
import { AdminNotice } from '../../ui/AdminNotice';

function getInitialTravelFeeInput(booking: AdminBooking): string {
  const suggestedRoundTripCentavos = booking.travel_fee_confirmed_at
    ? booking.travel_fee_centavos
    : booking.estimated_one_way_fare_centavos !== null &&
        booking.estimated_one_way_fare_centavos !== undefined
      ? booking.estimated_one_way_fare_centavos * 2
      : booking.travel_fee_centavos;
  return suggestedRoundTripCentavos > 0
    ? formatPesoInputFromCentavos(suggestedRoundTripCentavos)
    : '';
}

interface TravelFeeConfirmFormBodyProps {
  formId: string;
  booking: AdminBooking;
  isMutating: boolean;
  onSubmit: (travelFeeCentavos: number) => Promise<void>;
}

function TravelFeeConfirmFormBody({
  formId,
  booking,
  isMutating,
  onSubmit,
}: TravelFeeConfirmFormBodyProps) {
  const [travelFeeInput, setTravelFeeInput] = useState(() =>
    getInitialTravelFeeInput(booking),
  );
  const [formError, setFormError] = useState<string | null>(null);
  const estimatedOneWayCentavos = booking.estimated_one_way_fare_centavos;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsedCentavos =
      travelFeeInput.trim() === ''
        ? 0
        : parsePesosToCentavos(travelFeeInput, { maxCentavos: 10_000_000 });
    if (parsedCentavos === null) {
      setFormError('Enter a valid round-trip transportation fee in PHP.');
      return;
    }

    await onSubmit(parsedCentavos);
  };

  return (
    <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && <AdminNotice tone="error" message={formError} />}

      {typeof estimatedOneWayCentavos === 'number' && (
        <p className="rounded-md bg-sand/50 px-3.5 py-2.5 text-xs text-taupe tabular-nums">
          Client estimate:{' '}
          <span className="font-semibold text-espresso">
            {formatPhpFromCentavos(estimatedOneWayCentavos)} one-way × 2 ={' '}
            {formatPhpFromCentavos(estimatedOneWayCentavos * 2)} round-trip
          </span>
        </p>
      )}

      <TextField
        id={`admin-travel-fee-${booking.id}`}
        label="Confirmed round-trip fee (PHP)"
        type="text"
        inputMode="decimal"
        disabled={isMutating}
        value={travelFeeInput}
        onChange={(event) => {
          setFormError(null);
          setTravelFeeInput(event.target.value);
        }}
        placeholder="0"
        hint="Leave blank or enter 0 if no fee applies."
      />
    </form>
  );
}

export function TravelFeeConfirmModal({
  isOpen,
  booking,
  isMutating,
  onSubmit,
  onCancel,
}: TravelFeeConfirmModalProps) {
  const formId = useId();
  const handleClose = () => {
    if (!isMutating) {
      onCancel();
    }
  };

  return (
    <PortalModal
      isOpen={isOpen}
      onClose={handleClose}
      title="Update transportation fee"
      description={`Set the confirmed round-trip fee for ${booking.client_name} (${booking.reference_code}).`}
      size="sm"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <PortalButton
            variant="secondary"
            size="md"
            disabled={isMutating}
            onClick={onCancel}
          >
            Cancel
          </PortalButton>
          <PortalButton
            type="submit"
            form={formId}
            variant="primary"
            size="md"
            disabled={isMutating}
          >
            Save fee
          </PortalButton>
        </div>
      }
    >
      <TravelFeeConfirmFormBody
        key={`${booking.id}-${booking.travel_fee_centavos}-${booking.travel_fee_confirmed_at ?? 'unconfirmed'}`}
        formId={formId}
        booking={booking}
        isMutating={isMutating}
        onSubmit={onSubmit}
      />
    </PortalModal>
  );
}
