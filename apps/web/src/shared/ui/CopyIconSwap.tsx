import { Check, Copy } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '../lib/cn';
import { feedbackSwapVariants } from '../lib/motion';
import type { CopyIconSwapProps } from '../types/ui.types';

export function CopyIconSwap({
  copied,
  sizeClassName = 'h-3.5 w-3.5',
  idleClassName = 'text-taupe',
  copiedClassName = 'text-rosewood',
}: CopyIconSwapProps) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center">
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="copied"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={feedbackSwapVariants}
            className="inline-flex"
          >
            <Check
              className={cn(sizeClassName, copiedClassName)}
              aria-hidden="true"
            />
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={feedbackSwapVariants}
            className="inline-flex"
          >
            <Copy
              className={cn(sizeClassName, idleClassName)}
              aria-hidden="true"
            />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
