import { cn } from '../../lib/cn';
import type { SelectFieldProps } from '../../types/ui.types';

export function SelectField({
  id,
  label,
  className,
  children,
  ...selectProps
}: SelectFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-espresso">
        {label}
      </label>
      <select
        id={id}
        className="h-12 w-full rounded-md border border-border-warm bg-cream px-4 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55"
        {...selectProps}
      >
        {children}
      </select>
    </div>
  );
}
