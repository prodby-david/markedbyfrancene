import type { BookLocationAddonsStepProps } from '../../types/clientBookWizard.types';
import { BookAddonsPickerSection } from './BookAddonsPickerSection';
import { BookLocationFareSection } from './BookLocationFareSection';

export function BookLocationAddonsStep({
  availableAddons,
  addonQuantities,
  serviceAddress,
  oneWayFareInput,
  fareInputError,
  estimatedOneWayFareCentavos,
  onSetAddonQuantity,
  onSetServiceAddress,
  onSetOneWayFareInput,
}: BookLocationAddonsStepProps) {
  return (
    <section
      aria-label="Service address and optional add-ons"
      className="divide-y divide-border-warm overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <BookLocationFareSection
        serviceAddress={serviceAddress}
        oneWayFareInput={oneWayFareInput}
        fareInputError={fareInputError}
        estimatedOneWayFareCentavos={estimatedOneWayFareCentavos}
        onSetServiceAddress={onSetServiceAddress}
        onSetOneWayFareInput={onSetOneWayFareInput}
      />

      <BookAddonsPickerSection
        availableAddons={availableAddons}
        addonQuantities={addonQuantities}
        onSetAddonQuantity={onSetAddonQuantity}
      />
    </section>
  );
}
