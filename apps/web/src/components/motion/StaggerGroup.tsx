import { motion } from 'motion/react';
import { defaultViewport, staggerContainerVariants } from '../../lib/motion';
import type { StaggerGroupProps } from '../../types/motion.types';

export function StaggerGroup({
  children,
  className,
  delay = 0,
  mountImmediate = false,
}: StaggerGroupProps) {
  return (
    <motion.div
      initial="hidden"
      animate={mountImmediate ? 'visible' : undefined}
      whileInView={mountImmediate ? undefined : 'visible'}
      viewport={mountImmediate ? undefined : defaultViewport}
      custom={delay}
      variants={staggerContainerVariants}
      className={className}
    >
      {children}
    </motion.div>
  );
}
