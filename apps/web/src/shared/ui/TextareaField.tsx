import { cn } from '../lib/cn';
import type { TextareaFieldProps } from '../types/ui.types';

export function TextareaField({
  id,
  label,
  className,
  ...textareaProps
}: TextareaFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium leading-[1.3] text-espresso">
        {label}
      </label>
      <textarea
        id={id}
        className="w-full rounded-md border border-border-warm bg-cream px-4 py-3 text-sm font-normal leading-[1.45] text-espresso caret-rosewood transition-[border-color,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] placeholder:text-taupe/85 hover:border-espresso/35 focus:border-espresso/60 focus:shadow-input-focus focus-visible:outline-none"
        {...textareaProps}
      />
    </div>
  );
}
