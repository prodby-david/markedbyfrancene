import { motion } from 'motion/react';
import {
  defaultViewport,
  editorialCurtainVariants,
  editorialEase,
  fadeUpVariants,
} from '../../lib/motion';
import type { RevealProps } from '../../types/motion.types';

export function Reveal({
  children,
  className,
  delay = 0,
  mountImmediate = false,
  variant = 'fade',
}: RevealProps) {
  const variants =
    variant === 'curtain' ? editorialCurtainVariants : fadeUpVariants;
  const transition = {
    duration: variant === 'curtain' ? 0.62 : 0.5,
    delay,
    ease: editorialEase,
  };

  return (
    <motion.div
      initial="hidden"
      animate={mountImmediate ? 'visible' : undefined}
      whileInView={mountImmediate ? undefined : 'visible'}
      viewport={mountImmediate ? undefined : defaultViewport}
      variants={variants}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}
