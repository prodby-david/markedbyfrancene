import { ArrowDown, ArrowUp, Edit3 } from 'lucide-react';
import {
  formatDurationMinutes,
  formatPhpFromCentavos,
} from '../../../shared/lib/currency';
import { Badge } from '../../../shared/ui/Badge';
import { PortalButton } from '../../../shared/ui/PortalButton';
import { portalCompactIconButtonClassName } from '../../../shared/ui/portalControlStyles';
import type { ServiceCatalogItemProps } from '../types/adminCatalog.types';
import { ServiceAddonsPanel } from './services/ServiceAddonsPanel';

export function ServiceCatalogItem({
  service,
  index,
  totalCount,
  isExpanded,
  isMutating,
  onToggleExpand,
  onReorder,
  onEditService,
  onToggleServiceActive,
  onDeleteService,
  onAddAddon,
  onEditAddon,
  onToggleAddonActive,
  onDeleteAddon,
}: ServiceCatalogItemProps) {
  return (
    <article className="px-4 py-5 sm:px-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-sans text-base font-semibold leading-[1.3] tracking-[-0.015em] text-balance text-espresso">
              {service.name}
            </h2>
            <Badge variant="sand">{service.category}</Badge>
            {!service.is_active && <Badge variant="blush">Inactive</Badge>}
          </div>

          <p className="mt-1.5 max-w-[62ch] text-sm font-normal leading-[1.45] text-pretty text-taupe">
            {service.description}
          </p>

          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-border-warm/70 pt-3.5 text-sm sm:grid-cols-3 tabular-nums">
            <div className="min-w-0">
              <dt className="text-xs text-taupe">Base rate</dt>
              <dd className="mt-0.5 font-sans text-lg font-semibold tracking-[-0.02em] text-espresso">
                {formatPhpFromCentavos(service.base_price_centavos)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-taupe">Deposit</dt>
              <dd className="mt-0.5 font-medium text-espresso">
                {formatPhpFromCentavos(service.deposit_centavos)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-taupe">Duration</dt>
              <dd className="mt-0.5 font-medium text-espresso">
                {formatDurationMinutes(service.duration_minutes)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={index === 0 || isMutating}
            onClick={() => onReorder('up')}
            aria-label={`Move ${service.name} up`}
            className={portalCompactIconButtonClassName}
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={index === totalCount - 1 || isMutating}
            onClick={() => onReorder('down')}
            aria-label={`Move ${service.name} down`}
            className={portalCompactIconButtonClassName}
          >
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
          <PortalButton
            variant="secondary"
            size="sm"
            disabled={isMutating}
            aria-label={`Edit ${service.name}`}
            onClick={onEditService}
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </PortalButton>
          <PortalButton
            variant={service.is_active ? 'quiet' : 'accent'}
            size="sm"
            disabled={isMutating}
            aria-label={
              service.is_active
                ? `Pause ${service.name}`
                : `Activate ${service.name}`
            }
            onClick={onToggleServiceActive}
          >
            {service.is_active ? 'Pause' : 'Activate'}
          </PortalButton>
          <PortalButton
            variant="quiet"
            size="sm"
            disabled={isMutating}
            aria-label={`Delete ${service.name}`}
            className="text-rosewood hover:bg-blush-100"
            onClick={onDeleteService}
          >
            Delete
          </PortalButton>
        </div>
      </div>

      <ServiceAddonsPanel
        addons={service.addons}
        isExpanded={isExpanded}
        isMutating={isMutating}
        onToggleExpand={onToggleExpand}
        onAddAddon={onAddAddon}
        onEditAddon={onEditAddon}
        onToggleAddonActive={onToggleAddonActive}
        onDeleteAddon={onDeleteAddon}
      />
    </article>
  );
}
