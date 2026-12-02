import { cn } from '../../lib/cn';
import type { TextareaFieldProps } from '../../types/ui.types';

export function TextareaField({
  id,
  label,
  className,
  ...textareaProps
}: TextareaFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-espresso">
        {label}
      </label>
      <textarea
        id={id}
        className="w-full rounded-md border border-border-warm bg-cream px-4 py-3 text-sm text-espresso caret-rosewood placeholder:text-taupe focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-rosewood"
        {...textareaProps}
      />
    </div>
  );
}
