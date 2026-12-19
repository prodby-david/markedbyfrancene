import { ListPlus, Minus, Plus } from 'lucide-react';
import { formatPhpFromCentavos } from '../../../../shared/lib/currency';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import { portalIconButtonClassName } from '../../../../shared/ui/portalControlStyles';
import type { BookAddonsPickerSectionProps } from '../../types/clientBookWizard.types';

export function BookAddonsPickerSection({
  availableAddons,
  addonQuantities,
  onSetAddonQuantity,
}: BookAddonsPickerSectionProps) {
  return (
    <div className="space-y-4 p-4 sm:p-5">
      <div>
        <h2 className="font-sans text-sm font-semibold text-espresso">
          Optional add-ons
        </h2>
        <p className="mt-0.5 text-xs text-taupe">
          Add extra entourage heads, hair styling upgrades, or trial extensions.
        </p>
      </div>

      {availableAddons.length === 0 ? (
        <div className="rounded-md bg-sand/35">
          <PortalEmptyState
            compact
            framed={false}
            icon={<ListPlus className="h-4 w-4" aria-hidden="true" />}
            title="No optional add-ons listed for this package"
            description="Proceed directly to pick your date and time slot."
          />
        </div>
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
                  <p className="break-words font-sans text-sm font-medium text-espresso">
                    {addon.name}
                  </p>
                  {addon.description && (
                    <p className="mt-0.5 break-words text-xs text-taupe">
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
                    onClick={() => onSetAddonQuantity(addon.id, quantity - 1)}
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
                    onClick={() => onSetAddonQuantity(addon.id, quantity + 1)}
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
  );
}
