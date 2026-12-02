import { ArrowDown, ArrowUp, ChevronDown, Edit3, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Badge } from '../../../components/ui/Badge';
import { PortalButton } from '../../../components/ui/PortalButton';
import { portalCompactIconButtonClassName } from '../../../components/ui/portalControlStyles';
import {
  formatDurationMinutes,
  formatPhpFromCentavos,
} from '../../../lib/currency';
import {
  adminAccordionVariants,
  adminQuickTransition,
} from '../utils/adminMotion';
import type { ServiceCatalogItemProps } from '../types/adminFeature.types';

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
  onAddAddon,
  onEditAddon,
  onToggleAddonActive,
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

          <p className="mt-1.5 max-w-[62ch] text-sm leading-[1.55] text-pretty text-taupe">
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
            onClick={onEditService}
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </PortalButton>
          <PortalButton
            variant={service.is_active ? 'quiet' : 'accent'}
            size="sm"
            disabled={isMutating}
            onClick={onToggleServiceActive}
          >
            {service.is_active ? 'Deactivate' : 'Activate'}
          </PortalButton>
        </div>
      </div>

      <div className="mt-4 border-t border-border-warm/70 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={isExpanded}
            className="inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-espresso transition-colors hover:text-rosewood focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood cursor-pointer"
          >
            <span className="tabular-nums">
              Add-ons ({service.addons.length})
            </span>
            <motion.span
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={adminQuickTransition}
              className="inline-flex shrink-0"
            >
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </motion.span>
          </button>
          <PortalButton variant="quiet" size="sm" onClick={onAddAddon}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add to service</span>
          </PortalButton>
        </div>

        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              key="addons-panel"
              initial="collapsed"
              animate="expanded"
              exit="collapsed"
              variants={adminAccordionVariants}
              className="overflow-hidden"
            >
              <div className="mt-2 divide-y divide-border-warm/70 border-t border-border-warm/70">
                {service.addons.length === 0 ? (
                  <p className="py-3 text-xs text-taupe">
                    No add-ons attached to this service yet.
                  </p>
                ) : (
                  service.addons.map((addon) => (
                    <div
                      key={addon.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-espresso">
                            {addon.name}
                          </span>
                          <Badge variant={addon.is_active ? 'sand' : 'blush'}>
                            {addon.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                          {addon.service_id === null && (
                            <Badge variant="champagne">Global</Badge>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-taupe tabular-nums">
                          <span>
                            +{formatPhpFromCentavos(addon.price_centavos)}
                          </span>
                          <span>+{addon.extra_minutes} min</span>
                          <span>Max qty {addon.max_quantity}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <PortalButton
                          variant="secondary"
                          size="sm"
                          disabled={isMutating}
                          onClick={() => onEditAddon(addon)}
                        >
                          Edit
                        </PortalButton>
                        <PortalButton
                          variant="quiet"
                          size="sm"
                          disabled={isMutating}
                          onClick={() => onToggleAddonActive(addon.id)}
                        >
                          {addon.is_active ? 'Disable' : 'Enable'}
                        </PortalButton>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </article>
  );
}
