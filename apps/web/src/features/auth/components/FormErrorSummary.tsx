import { AnimatePresence, motion } from 'motion/react';
import { errorRevealVariants } from '../../../shared/lib/motion';
import type { FormErrorSummaryProps } from '../types/auth.types';

export function FormErrorSummary({
  items,
  containerRef,
}: FormErrorSummaryProps) {
  return (
    <AnimatePresence initial={false}>
      {items.length > 0 && (
        <motion.div
          key="auth-error-summary"
          ref={containerRef}
          role="alert"
          tabIndex={-1}
          aria-labelledby="auth-error-summary-heading"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={errorRevealVariants}
          className="overflow-hidden rounded-md border border-rosewood/45 bg-blush-100 p-4 text-espresso"
        >
          <h2
            id="auth-error-summary-heading"
            className="font-sans text-sm font-semibold leading-[1.3] text-espresso"
          >
            Please check the highlighted fields
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-[1.45] text-rosewood">
            {items.map((item) => (
              <li key={item.fieldId}>
                <a
                  href={`#${item.fieldId}`}
                  className="font-medium underline underline-offset-4 transition-colors hover:text-espresso"
                >
                  {item.message}
                </a>
              </li>
            ))}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
