import type { Transition, Variants } from 'motion/react';
import { editorialEase } from '../../../lib/motion';

export const adminQuickTransition: Transition = {
  duration: 0.16,
  ease: editorialEase,
};

export const adminTabPillTransition: Transition = {
  duration: 0.2,
  ease: editorialEase,
};

export const adminModalVariants: Variants = {
  hidden: { opacity: 0, scale: 0.98, y: 6 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.2, ease: editorialEase },
  },
  exit: {
    opacity: 0,
    scale: 0.985,
    y: 4,
    transition: { duration: 0.13, ease: editorialEase },
  },
};

export const adminDrawerLeftVariants: Variants = {
  hidden: { x: '-100%' },
  visible: {
    x: 0,
    transition: { duration: 0.22, ease: editorialEase },
  },
  exit: {
    x: '-100%',
    transition: { duration: 0.16, ease: editorialEase },
  },
};

export const adminAccordionVariants: Variants = {
  collapsed: {
    opacity: 0,
    height: 0,
    transition: { duration: 0.14, ease: editorialEase },
  },
  expanded: {
    opacity: 1,
    height: 'auto',
    transition: { duration: 0.2, ease: editorialEase },
  },
};

export const adminRevealVariants: Variants = {
  hidden: { opacity: 0, y: -4 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.18, ease: editorialEase },
  },
  exit: {
    opacity: 0,
    y: -3,
    transition: { duration: 0.12, ease: editorialEase },
  },
};
