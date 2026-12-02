import { motion } from 'motion/react';
import { fadeUpVariants } from '../../lib/motion';
import type { StaggerItemProps } from '../../types/motion.types';

export function StaggerItem({ children, className }: StaggerItemProps) {
  return (
    <motion.div variants={fadeUpVariants} className={className}>
      {children}
    </motion.div>
  );
}
