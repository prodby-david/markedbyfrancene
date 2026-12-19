import { formatPhpFromCentavos } from '../../../../shared/lib/currency';
import { Badge } from '../../../../shared/ui/Badge';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import type { ServiceAddonRowProps } from '../../types/adminCatalog.types';

export function ServiceAddonRow({
  addon,
  isMutating,
  onEditAddon,
  onToggleAddonActive,
  onDeleteAddon,
}: ServiceAddonRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-espresso">{addon.name}</span>
          <Badge variant={addon.is_active ? 'sand' : 'blush'}>
            {addon.is_active ? 'Active' : 'Inactive'}
          </Badge>
          {addon.service_id === null && (
            <Badge variant="champagne">Global</Badge>
          )}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-taupe tabular-nums">
          <span>+{formatPhpFromCentavos(addon.price_centavos)}</span>
          <span>+{addon.extra_minutes} min</span>
          <span>Max qty {addon.max_quantity}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <PortalButton
          variant="secondary"
          size="sm"
          disabled={isMutating}
          aria-label={`Edit ${addon.name}`}
          onClick={() => onEditAddon(addon)}
        >
          Edit
        </PortalButton>
        <PortalButton
          variant="quiet"
          size="sm"
          disabled={isMutating}
          aria-label={
            addon.is_active
              ? `Disable ${addon.name}`
              : `Enable ${addon.name}`
          }
          onClick={() => onToggleAddonActive(addon.id)}
        >
          {addon.is_active ? 'Disable' : 'Enable'}
        </PortalButton>
        <PortalButton
          variant="quiet"
          size="sm"
          disabled={isMutating}
          aria-label={`Delete ${addon.name}`}
          className="text-rosewood hover:bg-blush-100"
          onClick={() => onDeleteAddon(addon.id)}
        >
          Delete
        </PortalButton>
      </div>
    </div>
  );
}
