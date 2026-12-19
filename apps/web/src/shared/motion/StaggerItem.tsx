import { motion } from 'motion/react';
import { fadeUpVariants } from '../lib/motion';
import type { StaggerItemProps } from '../types/motion.types';

export function StaggerItem({
  children,
  className,
  as = 'div',
}: StaggerItemProps) {
  const Component = as === 'li' ? motion.li : motion.div;

  return (
    <Component variants={fadeUpVariants} className={className}>
      {children}
    </Component>
  );
}
