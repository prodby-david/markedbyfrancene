import { cn } from '../lib/cn';
import type { SelectFieldProps } from '../types/ui.types';

export function SelectField({
  id,
  label,
  className,
  children,
  ...selectProps
}: SelectFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium leading-[1.3] text-espresso">
        {label}
      </label>
      <select
        id={id}
        className="h-12 w-full rounded-md border border-border-warm bg-cream px-4 text-base font-normal leading-normal text-espresso transition-[border-color,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-espresso/35 focus:border-espresso/60 focus:shadow-input-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-55"
        {...selectProps}
      >
        {children}
      </select>
    </div>
  );
}
