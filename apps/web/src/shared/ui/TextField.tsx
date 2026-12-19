import { AnimatePresence, motion } from 'motion/react';
import { cn } from '../lib/cn';
import { errorRevealVariants } from '../lib/motion';
import type { TextFieldProps } from '../types/ui.types';

export function TextField({
  id,
  label,
  hint,
  error,
  trailing,
  className,
  ...inputProps
}: TextFieldProps) {
  const hintId = hint && !error ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium leading-[1.3] text-espresso">
        {label}
      </label>
      <div className={cn('relative', error && 'mbf-input-shake')}>
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-12 w-full rounded-md border bg-cream px-4 text-base font-normal leading-normal text-espresso caret-rosewood transition-[border-color,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] placeholder:text-taupe/85 disabled:cursor-not-allowed disabled:bg-sand/60 disabled:opacity-60',
            error
              ? 'border-rosewood bg-blush-100/25 focus:border-rosewood focus:shadow-input-error'
              : 'border-border-warm hover:border-espresso/35 focus:border-espresso/60 focus:shadow-input-focus',
            Boolean(trailing) && 'pr-12',
          )}
          {...inputProps}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-1 flex items-center">
            {trailing}
          </div>
        )}
      </div>
      {hint && !error && (
        <p id={hintId} className="text-xs font-normal leading-[1.45] text-taupe">
          {hint}
        </p>
      )}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            key="field-error"
            id={errorId}
            role="alert"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={errorRevealVariants}
            className="overflow-hidden text-xs font-medium leading-[1.4] text-rosewood"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
