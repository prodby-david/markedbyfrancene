import { cn } from '../../lib/cn';
import type {
  PortalButtonSize,
  PortalButtonStyleOptions,
  PortalButtonVariant,
} from '../../types/ui.types';

const variantClasses: Record<PortalButtonVariant, string> = {
  primary:
    'border border-espresso bg-espresso text-cream hover:bg-rosewood hover:border-rosewood active:translate-y-px',
  accent:
    'border border-rosewood bg-rosewood text-cream hover:bg-espresso hover:border-espresso active:translate-y-px',
  secondary:
    'border border-border-warm bg-cream text-espresso hover:border-espresso/35 hover:bg-sand/60 active:translate-y-px',
  quiet:
    'border border-transparent bg-transparent text-taupe hover:bg-sand/65 hover:text-espresso active:translate-y-px',
  danger:
    'border border-border-warm bg-cream text-rosewood hover:border-rosewood/70 hover:bg-blush-100/75 active:translate-y-px',
};

const sizeClasses: Record<PortalButtonSize, string> = {
  sm: 'min-h-10 px-3 py-1.5 text-xs sm:min-h-8',
  md: 'min-h-10 px-3.5 py-2 text-sm sm:min-h-9',
};

const iconButtonBaseClassName =
  'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border-warm/85 bg-cream text-espresso transition-colors hover:border-espresso/35 hover:bg-sand/55 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer';

export const portalIconButtonClassName = `${iconButtonBaseClassName} sm:h-9 sm:w-9`;

export const portalCompactIconButtonClassName = `${iconButtonBaseClassName} sm:h-8 sm:w-8`;

export function getPortalButtonClassName({
  variant = 'secondary',
  size = 'md',
  fullWidth = false,
  className,
}: PortalButtonStyleOptions): string {
  return cn(
    'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-sans font-medium normal-case tracking-normal transition-[background-color,border-color,color,transform] duration-150 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55 disabled:active:translate-y-0',
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && 'w-full',
    className,
  );
}
