import { Link } from 'react-router';
import {
  formatDurationMinutes,
  formatPhpFromCentavos,
} from '../../../../shared/lib/currency';
import {
  formatManilaShortDay,
  formatManilaStartTime,
} from '../../../../shared/lib/datetime';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { TextareaField } from '../../../../shared/ui/TextareaField';
import type { BookReviewStepProps } from '../../types/clientFeature.types';

export function BookReviewStep({
  service,
  availableAddons,
  addonQuantities,
  serviceAddress,
  selectedDate,
  selectedSlotUtc,
  estimate,
  estimatedOneWayFareCentavos,
  clientNotes,
  isSubmitting,
  onSetClientNotes,
  onSubmitBooking,
}: BookReviewStepProps) {
  const chosenAddons = availableAddons
    .map((addon) => ({ addon, qty: addonQuantities[addon.id] ?? 0 }))
    .filter((entry) => entry.qty > 0);

  return (
    <section
      aria-label="Review reservation details"
      className="divide-y divide-border-warm overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <div className="space-y-3 p-4 sm:p-5">
        <h2 className="font-sans text-sm font-semibold text-espresso">
          Confirm appointment summary
        </h2>
        <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-taupe">Service</dt>
            <dd className="mt-0.5 break-words font-medium text-espresso">
              {service.name}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-taupe">Schedule</dt>
            <dd className="mt-0.5 break-words font-medium text-espresso tabular-nums">
              {formatManilaShortDay(selectedDate)},{' '}
              {formatManilaStartTime(selectedSlotUtc)} (
              {formatDurationMinutes(estimate.totalDurationMinutes)})
            </dd>
          </div>
          <div className="min-w-0 sm:col-span-2">
            <dt className="text-taupe">Service address</dt>
            <dd className="mt-0.5 break-words font-medium text-espresso">
              {serviceAddress}
            </dd>
          </div>
          {estimatedOneWayFareCentavos !== null && (
            <div className="min-w-0 sm:col-span-2">
              <dt className="text-taupe">Transportation fee estimate</dt>
              <dd className="mt-0.5 break-words font-medium text-espresso tabular-nums">
                {formatPhpFromCentavos(estimatedOneWayFareCentavos)} one-way × 2 ={' '}
                {formatPhpFromCentavos(estimatedOneWayFareCentavos * 2)} round-trip
                (pending Francene&apos;s confirmation)
              </dd>
            </div>
          )}
          {chosenAddons.length > 0 && (
            <div className="min-w-0 sm:col-span-2">
              <dt className="text-taupe">Add-ons</dt>
              <dd className="mt-0.5 space-y-1 font-medium text-espresso tabular-nums">
                {chosenAddons.map(({ addon, qty }) => (
                  <p key={addon.id} className="break-words">
                    {addon.name} x {qty} (+
                    {formatPhpFromCentavos(addon.price_centavos * qty)})
                  </p>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        <TextareaField
          id="book-client-notes"
          label="Preparation notes or skin sensitivities (optional)"
          rows={3}
          maxLength={1000}
          value={clientNotes}
          disabled={isSubmitting}
          onChange={(event) => onSetClientNotes(event.target.value)}
          placeholder="Allergies, preferred glam intensity, parking or call-time notes"
        />
      </div>

      <div className="space-y-4 bg-sand/35 p-4 sm:p-5">
        <div className="space-y-1.5 text-xs font-normal leading-[1.45] text-taupe">
          <p className="tabular-nums">
            Final totals are verified by the server. Continuing locks this slot for 15 minutes so you can upload your 50% downpayment receipt right away.
          </p>
          <p>
            Proceeding means you agree to our{' '}
            <Link
              to="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-rosewood underline underline-offset-4 transition-colors hover:text-espresso"
            >
              Terms &amp; Conditions
            </Link>{' '}
            and{' '}
            <Link
              to="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-rosewood underline underline-offset-4 transition-colors hover:text-espresso"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>

        <PortalButton
          variant="accent"
          size="md"
          disabled={isSubmitting}
          onClick={() => {
            void onSubmitBooking();
          }}
        >
          {isSubmitting
            ? 'Locking slot for checkout…'
            : 'Proceed to Payment (15-min lock)'}
        </PortalButton>
      </div>
    </section>
  );
}
