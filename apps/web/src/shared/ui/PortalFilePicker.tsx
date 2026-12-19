import { Upload } from 'lucide-react';
import { cn } from '../lib/cn';
import type {
  PortalFilePickerProps,
  PortalFilePickerVariant,
} from '../types/ui.types';

const variantClasses: Record<PortalFilePickerVariant, string> = {
  dashed:
    'min-h-11 w-full border-dashed border-border-warm bg-sand/45 px-4 py-2.5 hover:border-rosewood hover:bg-blush-100/50',
  field:
    'h-12 w-full border-dashed border-border-warm bg-cream px-3 hover:border-rosewood hover:bg-blush-100/50',
  solid:
    'min-h-11 border-border-warm/85 bg-cream px-3 py-2 hover:border-espresso/35 hover:bg-sand/55',
};

export function PortalFilePicker({
  label,
  icon,
  variant = 'dashed',
  inputRef,
  className,
  ...inputProps
}: PortalFilePickerProps) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-center justify-center gap-2 rounded-md border text-xs font-medium text-espresso transition-colors active:translate-y-px focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-rosewood',
        variantClasses[variant],
        className,
      )}
    >
      {icon ?? (
        <Upload
          className={cn(
            'h-4 w-4 shrink-0',
            variant === 'solid' ? 'text-taupe' : 'text-rosewood',
          )}
          aria-hidden="true"
        />
      )}
      <span className="min-w-0 truncate">{label}</span>
      <input
        ref={inputRef}
        type="file"
        className="sr-only disabled:cursor-not-allowed disabled:opacity-55"
        {...inputProps}
      />
    </label>
  );
}
