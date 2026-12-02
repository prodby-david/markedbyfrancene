import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Badge } from '../../../components/ui/Badge';
import { PortalButton } from '../../../components/ui/PortalButton';
import { portalCompactIconButtonClassName } from '../../../components/ui/portalControlStyles';
import type { AdminPortfolioCardProps } from '../types/adminFeature.types';
import { adminRevealVariants } from '../utils/adminMotion';

export function AdminPortfolioCard({
  item,
  index,
  totalCount,
  isMutating,
  isConfirmingDelete,
  onReorder,
  onEdit,
  onTogglePublish,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
}: AdminPortfolioCardProps) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border-warm/85 bg-cream transition-colors hover:border-espresso/30">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-sand">
        {item.public_url && (
          <img
            src={item.public_url}
            alt={item.title}
            width={800}
            height={1000}
            loading={index < 3 ? 'eager' : 'lazy'}
            className="h-full w-full object-cover object-top"
          />
        )}
        {!item.is_published && (
          <div className="absolute left-3 top-3">
            <Badge variant="champagne">Draft</Badge>
          </div>
        )}
        <span className="absolute right-3 top-3 rounded-full bg-espresso/85 px-2.5 py-1 text-xs font-semibold text-cream tabular-nums">
          #{index + 1}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div className="min-w-0">
          <h2 className="font-sans text-base font-semibold leading-[1.3] tracking-[-0.015em] text-balance text-espresso">
            {item.title}
          </h2>
          <p className="mt-1 text-xs font-medium text-taupe">
            {item.category}
            {item.service_name ? ` · ${item.service_name}` : ''}
          </p>
          {item.caption && (
            <p className="mt-1.5 text-xs leading-[1.55] text-pretty text-taupe">
              {item.caption}
            </p>
          )}
        </div>

        <div className="mt-4 space-y-3 border-t border-border-warm pt-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                disabled={index === 0 || isMutating}
                onClick={() => onReorder('up')}
                aria-label={`Move ${item.title} earlier`}
                className={portalCompactIconButtonClassName}
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={index === totalCount - 1 || isMutating}
                onClick={() => onReorder('down')}
                aria-label={`Move ${item.title} later`}
                className={portalCompactIconButtonClassName}
              >
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="inline-flex items-center gap-1.5">
              <PortalButton
                variant="secondary"
                size="sm"
                disabled={isMutating}
                onClick={onEdit}
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </PortalButton>
              <PortalButton
                variant={item.is_published ? 'quiet' : 'accent'}
                size="sm"
                disabled={isMutating}
                onClick={onTogglePublish}
              >
                {item.is_published ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Publish</span>
                  </>
                )}
              </PortalButton>
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {isConfirmingDelete ? (
              <motion.div
                key="confirm-delete"
                initial="hidden"
                animate="visible"
                exit="exit"
                variants={adminRevealVariants}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-blush-100 px-3 py-2 text-xs"
              >
                <span className="font-medium text-rosewood">
                  Delete permanently?
                </span>
                <div className="inline-flex gap-1.5">
                  <PortalButton
                    variant="accent"
                    size="sm"
                    disabled={isMutating}
                    onClick={onConfirmDelete}
                  >
                    Confirm
                  </PortalButton>
                  <PortalButton
                    variant="secondary"
                    size="sm"
                    onClick={onCancelDelete}
                  >
                    Cancel
                  </PortalButton>
                </div>
              </motion.div>
            ) : (
              <motion.button
                key="request-delete"
                type="button"
                initial="hidden"
                animate="visible"
                exit="exit"
                variants={adminRevealVariants}
                onClick={onRequestDelete}
                className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-taupe transition-colors hover:text-rosewood focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove from lookbook</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </article>
  );
}
