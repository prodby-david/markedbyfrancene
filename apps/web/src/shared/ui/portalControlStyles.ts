import { cn } from '../lib/cn';
import type {
  PortalButtonSize,
  PortalButtonStyleOptions,
  PortalButtonVariant,
} from '../types/ui.types';

const variantClasses: Record<PortalButtonVariant, string> = {
  primary:
    'border border-espresso bg-espresso text-cream hover:-translate-y-px hover:bg-rosewood hover:border-rosewood active:scale-[0.98] active:translate-y-px',
  accent:
    'border border-rosewood bg-rosewood text-cream hover:-translate-y-px hover:bg-espresso hover:border-espresso active:scale-[0.98] active:translate-y-px',
  secondary:
    'border border-border-warm bg-cream text-espresso hover:-translate-y-px hover:border-espresso/40 hover:bg-sand/65 active:scale-[0.98] active:translate-y-px',
  quiet:
    'border border-transparent bg-transparent text-taupe hover:bg-sand/65 hover:text-espresso active:scale-[0.98] active:translate-y-px',
  danger:
    'border border-border-warm bg-cream text-rosewood hover:-translate-y-px hover:border-rosewood/70 hover:bg-blush-100/75 active:scale-[0.98] active:translate-y-px',
};

const sizeClasses: Record<PortalButtonSize, string> = {
  sm: 'min-h-10 px-3 py-1.5 text-xs leading-none sm:min-h-8',
  md: 'min-h-10 px-3.5 py-2 text-sm leading-none sm:min-h-9',
};

const iconButtonBaseClassName =
  'group inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border-warm/85 bg-cream text-espresso transition-[background-color,border-color,color,transform,scale,translate] duration-150 ease-[cubic-bezier(0.2,0.9,0.3,1)] hover:-translate-y-px hover:border-espresso/40 hover:bg-sand/55 active:scale-95 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0 disabled:active:scale-100 motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 motion-reduce:active:translate-y-0 cursor-pointer';

export const portalIconButtonClassName = `${iconButtonBaseClassName} sm:h-9 sm:w-9`;

export const portalCompactIconButtonClassName = `${iconButtonBaseClassName} sm:h-8 sm:w-8`;

const portalInputBaseClassName =
  'min-w-0 rounded-md border border-border-warm bg-cream font-normal text-espresso caret-rosewood placeholder:text-taupe/85 transition-[border-color,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-espresso/35 focus:border-espresso/60 focus:shadow-input-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-sand/60 disabled:opacity-55';

export const portalInputClassName = `${portalInputBaseClassName} h-10 w-full px-3 text-sm`;

export const portalInputMdClassName = `${portalInputBaseClassName} h-11 w-full px-3 text-sm`;

export const portalSearchInputClassName = `${portalInputBaseClassName} h-10 w-full pl-9 pr-4 text-base sm:text-sm`;

export function getPortalButtonClassName({
  variant = 'secondary',
  size = 'md',
  fullWidth = false,
  className,
}: PortalButtonStyleOptions): string {
  return cn(
    'group inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-sans font-medium normal-case tracking-normal transition-[background-color,border-color,color,transform,scale,translate] duration-150 ease-[cubic-bezier(0.2,0.9,0.3,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0 disabled:active:scale-100 disabled:active:translate-y-0 motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 motion-reduce:active:translate-y-0 [&_svg]:shrink-0',
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && 'w-full',
    className,
  );
}
