import { ChevronDown, ListPlus, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useId } from 'react';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import type { ServiceAddonsPanelProps } from '../../types/adminCatalog.types';
import {
  adminAccordionVariants,
  adminQuickTransition,
} from '../../utils/adminMotion';
import { ServiceAddonRow } from './ServiceAddonRow';

export function ServiceAddonsPanel({
  addons,
  isExpanded,
  isMutating,
  onToggleExpand,
  onAddAddon,
  onEditAddon,
  onToggleAddonActive,
  onDeleteAddon,
}: ServiceAddonsPanelProps) {
  const panelId = useId();

  return (
    <div className="mt-4 border-t border-border-warm/70 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          aria-controls={panelId}
          className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-xs font-semibold text-espresso transition-colors hover:text-rosewood focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood"
        >
          <span className="tabular-nums">Add-ons ({addons.length})</span>
          <motion.span
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={adminQuickTransition}
            className="inline-flex shrink-0"
          >
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </motion.span>
        </button>
        <PortalButton
          variant="quiet"
          size="sm"
          disabled={isMutating}
          onClick={onAddAddon}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add add-on</span>
        </PortalButton>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="addons-panel"
            id={panelId}
            initial="collapsed"
            animate="expanded"
            exit="collapsed"
            variants={adminAccordionVariants}
            className="overflow-hidden"
          >
            <div className="mt-2 divide-y divide-border-warm/70 border-t border-border-warm/70">
              {addons.length === 0 ? (
                <PortalEmptyState
                  compact
                  framed={false}
                  icon={<ListPlus className="h-4 w-4" aria-hidden="true" />}
                  title="No add-ons yet"
                  description="Add optional extras like hair styling, touch-up kits, or entourage heads for this package."
                  actionLabel="Add add-on"
                  onAction={isMutating ? undefined : onAddAddon}
                />
              ) : (
                addons.map((addon) => (
                  <ServiceAddonRow
                    key={addon.id}
                    addon={addon}
                    isMutating={isMutating}
                    onEditAddon={onEditAddon}
                    onToggleAddonActive={onToggleAddonActive}
                    onDeleteAddon={onDeleteAddon}
                  />
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
