import { Search } from 'lucide-react';
import { cn } from '../lib/cn';
import type { PortalSearchInputProps } from '../types/ui.types';
import { portalSearchInputClassName } from './portalControlStyles';

export function PortalSearchInput({
  id,
  label,
  className,
  inputClassName,
  ...inputProps
}: PortalSearchInputProps) {
  return (
    <div className={cn('relative', className)}>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe"
        aria-hidden="true"
      />
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        type="search"
        className={cn(portalSearchInputClassName, inputClassName)}
        {...inputProps}
      />
    </div>
  );
}
