import { cn } from '../lib/cn';
import type {
  PortalInputFieldProps,
  PortalInputFieldSize,
} from '../types/ui.types';
import {
  portalInputClassName,
  portalInputMdClassName,
} from './portalControlStyles';

const labelSizeClasses: Record<PortalInputFieldSize, string> = {
  sm: 'text-xs font-medium text-espresso',
  md: 'text-sm font-medium leading-[1.3] text-espresso',
};

const inputSizeClasses: Record<PortalInputFieldSize, string> = {
  sm: portalInputClassName,
  md: portalInputMdClassName,
};

export function PortalInputField({
  id,
  label,
  size = 'sm',
  hideLabel = false,
  className,
  inputClassName,
  ...inputProps
}: PortalInputFieldProps) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col',
        !hideLabel && 'gap-1.5',
        className,
      )}
    >
      <label
        htmlFor={id}
        className={hideLabel ? 'sr-only' : labelSizeClasses[size]}
      >
        {label}
      </label>
      <input
        id={id}
        className={cn(inputSizeClasses[size], inputClassName)}
        {...inputProps}
      />
    </div>
  );
}
