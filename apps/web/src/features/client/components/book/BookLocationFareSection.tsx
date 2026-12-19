import { transportationFeeSteps } from '../../../../shared/constants/transportationFeeGuide';
import { formatPhpFromCentavos } from '../../../../shared/lib/currency';
import { TextField } from '../../../../shared/ui/TextField';
import type { BookLocationFareSectionProps } from '../../types/clientBookWizard.types';

export function BookLocationFareSection({
  serviceAddress,
  oneWayFareInput,
  fareInputError,
  estimatedOneWayFareCentavos,
  onSetServiceAddress,
  onSetOneWayFareInput,
}: BookLocationFareSectionProps) {
  const estimatedRoundTripCentavos =
    estimatedOneWayFareCentavos !== null ? estimatedOneWayFareCentavos * 2 : null;

  return (
    <div className="space-y-4 p-4 sm:p-5">
      <div>
        <h2 className="font-sans text-sm font-semibold text-espresso">
          Home / preparation address
        </h2>
        <p className="mt-0.5 text-xs text-taupe">
          Francene travels directly to your home, hotel, or event preparation location.
        </p>
      </div>

      <TextField
        id="book-service-address"
        label="Full service address"
        maxLength={500}
        value={serviceAddress}
        onChange={(event) => onSetServiceAddress(event.target.value)}
        placeholder="House/unit no., street, barangay, city, or hotel/event location"
        hint="Round-trip transportation fee (one-way × 2) is included in your estimated total and 50% deposit, and confirmed by Francene before your session."
        required
      />

      <div className="space-y-3 rounded-md border border-border-warm bg-sand/45 p-4">
        <div>
          <h3 className="font-sans text-xs font-semibold text-espresso">
            How transportation fees work
          </h3>
          <p className="mt-0.5 text-xs font-normal leading-[1.45] text-taupe">
            Check your fare in your preferred ride-hailing app and enter your one-way estimate below so Francene can confirm your total ahead of time.
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {transportationFeeSteps.map((step) => (
            <li
              key={step.number}
              className="min-w-0 rounded-md border border-border-warm bg-cream p-3"
            >
              <div className="flex items-baseline gap-2">
                <span className="shrink-0 font-display text-base italic leading-none text-rosewood tabular-nums">
                  {step.number}
                </span>
                <p className="text-xs font-semibold text-espresso">
                  {step.title}
                </p>
              </div>
              <p className="mt-1 text-xs font-normal leading-[1.45] text-taupe tabular-nums">
                {step.description}
              </p>
              {step.note && (
                <p className="mt-1 text-xs font-medium text-espresso tabular-nums">
                  {step.note}
                </p>
              )}
            </li>
          ))}
        </ol>

        <div className="pt-1">
          <TextField
            id="book-one-way-fare"
            label="Estimated one-way fare in PHP (optional)"
            inputMode="decimal"
            value={oneWayFareInput}
            error={fareInputError}
            onChange={(event) => onSetOneWayFareInput(event.target.value)}
            placeholder="e.g. 300"
            hint={
              estimatedRoundTripCentavos !== null &&
              estimatedOneWayFareCentavos !== null
                ? `Estimated round-trip: ${formatPhpFromCentavos(estimatedRoundTripCentavos)} (${formatPhpFromCentavos(estimatedOneWayFareCentavos)} × 2) — pending artist confirmation.`
                : 'Enter your one-way fare to preview the × 2 round-trip estimate.'
            }
          />
        </div>
      </div>
    </div>
  );
}
