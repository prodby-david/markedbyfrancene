import { Minus, Plus } from 'lucide-react';
import { portalIconButtonClassName } from '../../../../components/ui/portalControlStyles';
import { PortalEmptyState } from '../../../../components/ui/PortalEmptyState';
import { TextField } from '../../../../components/ui/TextField';
import { formatPhpFromCentavos } from '../../../../lib/currency';
import type { BookLocationAddonsStepProps } from '../../types/clientFeature.types';

export function BookLocationAddonsStep({
  availableAddons,
  addonQuantities,
  serviceAddress,
  onSetAddonQuantity,
  onSetServiceAddress,
}: BookLocationAddonsStepProps) {
  return (
    <section
      aria-label="Service address and optional add-ons"
      className="divide-y divide-border-warm overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <div className="space-y-4 p-5">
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
          value={serviceAddress}
          onChange={(event) => onSetServiceAddress(event.target.value)}
          placeholder="House/unit no., street, barangay, city, or hotel/event location"
          hint="Transportation fee is calculated based on your location and added to your remaining balance."
          required
        />
      </div>

      <div className="space-y-4 p-5">
        <div>
          <h2 className="font-sans text-sm font-semibold text-espresso">
            Optional add-ons
          </h2>
          <p className="mt-0.5 text-xs text-taupe">
            Add extra entourage heads, hair styling upgrades, or trial extensions.
          </p>
        </div>

        {availableAddons.length === 0 ? (
          <PortalEmptyState
            compact
            framed={false}
            title="No optional add-ons listed for this package"
            description="Proceed directly to pick your Asia/Manila date and time slot."
          />
        ) : (
          <ul className="divide-y divide-border-warm rounded-md bg-sand/35 px-4">
            {availableAddons.map((addon) => {
              const quantity = addonQuantities[addon.id] ?? 0;
              return (
                <li
                  key={addon.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-sans text-sm font-medium text-espresso">
                      {addon.name}
                    </p>
                    {addon.description && (
                      <p className="mt-0.5 text-xs text-taupe">
                        {addon.description}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-rosewood tabular-nums">
                      +{formatPhpFromCentavos(addon.price_centavos)} each, +
                      {addon.extra_minutes} min
                    </p>
                  </div>

                  <div className="flex items-center gap-2 tabular-nums">
                    <button
                      type="button"
                      disabled={quantity <= 0}
                      onClick={() =>
                        onSetAddonQuantity(addon.id, quantity - 1)
                      }
                      aria-label={`Decrease quantity of ${addon.name}`}
                      className={portalIconButtonClassName}
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-7 text-center text-sm font-semibold text-espresso">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={quantity >= addon.max_quantity}
                      onClick={() =>
                        onSetAddonQuantity(addon.id, quantity + 1)
                      }
                      aria-label={`Increase quantity of ${addon.name}`}
                      className={portalIconButtonClassName}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
