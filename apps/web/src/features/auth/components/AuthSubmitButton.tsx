import { Check, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from '../../../shared/ui/Button';
import { snappyTransition } from '../../../shared/lib/motion';
import type { AuthSubmitButtonProps } from '../types/auth.types';

export function AuthSubmitButton({
  isSubmitting,
  isSuccess = false,
  idleLabel,
  submittingLabel,
  successLabel = 'Done',
}: AuthSubmitButtonProps) {
  const isDisabled = isSubmitting || isSuccess;

  return (
    <Button
      type="submit"
      variant="primary"
      size="lg"
      fullWidth
      disabled={isDisabled}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isSuccess ? (
          <motion.span
            key="success"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={snappyTransition}
            className="inline-flex items-center gap-2"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>{successLabel}</span>
          </motion.span>
        ) : isSubmitting ? (
          <motion.span
            key="submitting"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={snappyTransition}
            className="inline-flex items-center gap-2"
          >
            <Loader2
              className="h-4 w-4 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
            <span>{submittingLabel}</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={snappyTransition}
            className="inline-flex items-center gap-2"
          >
            <span>{idleLabel}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </Button>
  );
}
