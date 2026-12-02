import { PortalButton } from '../../../../components/ui/PortalButton';
import { TextareaField } from '../../../../components/ui/TextareaField';
import { TextField } from '../../../../components/ui/TextField';
import {
  formatDurationMinutes,
  formatPhpFromCentavos,
} from '../../../../lib/currency';
import {
  formatManilaShortDay,
  formatManilaStartTime,
} from '../../../../lib/datetime';
import { formatLoyaltyCouponDiscount } from '../../../../lib/loyalty';
import type { BookReviewStepProps } from '../../types/clientFeature.types';

export function BookReviewStep({
  service,
  availableAddons,
  addonQuantities,
  serviceAddress,
  selectedDate,
  selectedSlotUtc,
  estimate,
  couponCode,
  clientNotes,
  activeCoupon,
  isSubmitting,
  onSetCouponCode,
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
      <div className="space-y-3 p-5">
        <h2 className="font-sans text-sm font-semibold text-espresso">
          Confirm appointment summary
        </h2>
        <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-taupe">Service</dt>
            <dd className="mt-0.5 font-medium text-espresso">{service.name}</dd>
          </div>
          <div>
            <dt className="text-taupe">Schedule (Asia/Manila)</dt>
            <dd className="mt-0.5 font-medium text-espresso tabular-nums">
              {formatManilaShortDay(selectedDate)},{' '}
              {formatManilaStartTime(selectedSlotUtc)} (
              {formatDurationMinutes(estimate.totalDurationMinutes)})
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-taupe">Service address</dt>
            <dd className="mt-0.5 font-medium text-espresso">
              {serviceAddress}
            </dd>
          </div>
          {chosenAddons.length > 0 && (
            <div className="sm:col-span-2">
              <dt className="text-taupe">Add-ons</dt>
              <dd className="mt-0.5 space-y-1 font-medium text-espresso tabular-nums">
                {chosenAddons.map(({ addon, qty }) => (
                  <p key={addon.id}>
                    {addon.name} x {qty} (+
                    {formatPhpFromCentavos(addon.price_centavos * qty)})
                  </p>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </div>

      <div className="space-y-4 p-5">
        <div>
          <TextField
            id="book-coupon-code"
            label="Repeat-client coupon code (optional)"
            value={couponCode}
            disabled={isSubmitting}
            onChange={(event) => onSetCouponCode(event.target.value)}
            placeholder="MBF-LOYAL-..."
            hint="Validated and applied server-side when placing your booking hold."
          />
          {activeCoupon && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-xs text-taupe">Your active reward:</span>
              <PortalButton
                variant="secondary"
                size="sm"
                disabled={isSubmitting}
                onClick={() => onSetCouponCode(activeCoupon.code)}
              >
                <span className="font-mono">{activeCoupon.code}</span>
                <span>({formatLoyaltyCouponDiscount(activeCoupon)})</span>
              </PortalButton>
            </div>
          )}
        </div>

        <TextareaField
          id="book-client-notes"
          label="Preparation notes or skin sensitivities (optional)"
          rows={3}
          value={clientNotes}
          disabled={isSubmitting}
          onChange={(event) => onSetClientNotes(event.target.value)}
          placeholder="Allergies, preferred glam intensity, parking or call-time notes"
        />
      </div>

      <div className="space-y-4 bg-sand/35 p-5">
        <p className="text-xs leading-relaxed text-taupe">
          Final totals, discount calculations, and slot locks are verified by the server. After placing this hold, upload your 50% deposit receipt within 2 hours.
        </p>

        <PortalButton
          variant="accent"
          size="md"
          disabled={isSubmitting}
          onClick={() => {
            void onSubmitBooking();
          }}
        >
          {isSubmitting ? 'Placing booking hold...' : 'Place booking hold'}
        </PortalButton>
      </div>
    </section>
  );
}
