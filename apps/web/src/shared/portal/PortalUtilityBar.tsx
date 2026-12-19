import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { feedbackSwapVariants } from '../lib/motion';
import { PortalBrandMark } from '../ui/PortalBrandMark';
import { portalIconButtonClassName } from '../ui/portalControlStyles';

interface PortalUtilityBarProps {
  brandTo: string;
  brandAriaLabel: string;
  brandSize?: 'sm' | 'md';
  maxWidthClassName: string;
  collapseExpandLabel: string;
  collapseCollapseLabel: string;
  openMenuAriaLabel: string;
  isCollapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onToggleMobile: () => void;
  desktopHeading: ReactNode;
  rightActions?: ReactNode;
}

export function PortalUtilityBar({
  brandTo,
  brandAriaLabel,
  brandSize = 'md',
  maxWidthClassName,
  collapseExpandLabel,
  collapseCollapseLabel,
  openMenuAriaLabel,
  isCollapsed,
  mobileOpen,
  onToggleCollapsed,
  onToggleMobile,
  desktopHeading,
  rightActions,
}: PortalUtilityBarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-border-warm/60 bg-cream/95 backdrop-blur-xs">
      <div
        className={cn(
          'mx-auto flex h-16 w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8',
          maxWidthClassName,
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-expanded={!isCollapsed}
            title={
              isCollapsed
                ? `${collapseExpandLabel} ([)`
                : `${collapseCollapseLabel} ([)`
            }
            aria-label={
              isCollapsed ? collapseExpandLabel : collapseCollapseLabel
            }
            className="hidden h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border-warm/80 bg-cream text-taupe transition-colors hover:border-espresso/35 hover:bg-sand/55 hover:text-espresso active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood lg:inline-flex"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isCollapsed ? (
                <motion.span
                  key="rail-open"
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  variants={feedbackSwapVariants}
                  className="inline-flex"
                >
                  <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                </motion.span>
              ) : (
                <motion.span
                  key="rail-close"
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  variants={feedbackSwapVariants}
                  className="inline-flex"
                >
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {desktopHeading}

          <div className="min-w-0 lg:hidden">
            <PortalBrandMark
              to={brandTo}
              ariaLabel={brandAriaLabel}
              size={brandSize}
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {rightActions}

          <button
            type="button"
            onClick={onToggleMobile}
            aria-expanded={mobileOpen}
            aria-label={openMenuAriaLabel}
            className={`${portalIconButtonClassName} lg:hidden`}
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
