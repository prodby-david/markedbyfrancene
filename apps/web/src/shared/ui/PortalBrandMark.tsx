import { Link } from 'react-router';
import { brandContact } from '../constants/brand';
import { cn } from '../lib/cn';
import type {
  PortalBrandMarkProps,
  PortalBrandMarkSize,
} from '../types/ui.types';

const BRAND_MARK_SIZE_CLASSES: Record<PortalBrandMarkSize, string> = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
};

export function PortalBrandMark({
  to,
  ariaLabel,
  size = 'md',
  showText = false,
  subtitle,
  collapsed = false,
  className,
  onClick,
}: PortalBrandMarkProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label={ariaLabel}
      title={!showText || collapsed ? brandContact.brandName : undefined}
      className={cn(
        'inline-flex items-center rounded-lg transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood',
        showText ? 'min-w-0' : 'shrink-0 justify-center',
        className,
      )}
    >
      <img
        src="/apple-touch-icon.png"
        alt=""
        width={180}
        height={180}
        decoding="async"
        aria-hidden="true"
        className={cn(
          'shrink-0 rounded-lg border border-border-warm/80 object-cover shadow-2xs',
          BRAND_MARK_SIZE_CLASSES[size],
        )}
      />
      {showText && (
        <span
          aria-hidden={collapsed}
          className={cn(
            'flex min-w-0 flex-col overflow-hidden transition-[opacity,max-width,margin] duration-200 ease-out motion-reduce:transition-none',
            collapsed
              ? 'ml-0 max-w-0 opacity-0'
              : 'ml-2.5 max-w-[10.5rem] opacity-100',
          )}
        >
          <span className="truncate font-sans text-[0.8125rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
            {brandContact.brandName}
          </span>
          {subtitle && (
            <span className="mt-0.5 truncate font-sans text-[0.6875rem] font-medium leading-[1.3] tracking-[0.02em] text-taupe/80">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
