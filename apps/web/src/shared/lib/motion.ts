import type { Transition, Variants } from 'motion/react';

export const editorialEase: readonly [number, number, number, number] = [
  0.16,
  1,
  0.3,
  1,
];

export const snappyEase: readonly [number, number, number, number] = [
  0.2,
  0.9,
  0.3,
  1,
];

export const editorialTransition: Transition = {
  duration: 0.45,
  ease: editorialEase,
};

export const snappyTransition: Transition = {
  duration: 0.14,
  ease: snappyEase,
};

export const quickTransition: Transition = {
  duration: 0.18,
  ease: editorialEase,
};

export const feedbackSwapVariants: Variants = {
  hidden: { opacity: 0, scale: 0.72 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: snappyTransition,
  },
  exit: {
    opacity: 0,
    scale: 0.72,
    transition: { duration: 0.1, ease: snappyEase },
  },
};

export const errorRevealVariants: Variants = {
  hidden: { opacity: 0, y: -4, height: 0 },
  visible: {
    opacity: 1,
    y: 0,
    height: 'auto',
    transition: { duration: 0.28, ease: editorialEase },
  },
  exit: {
    opacity: 0,
    y: -3,
    height: 0,
    transition: { duration: 0.18, ease: editorialEase },
  },
};

export const defaultViewport = {
  once: true,
  amount: 0.14,
} as const;

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: editorialTransition,
  },
};

export const portalEntranceVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: editorialEase,
    },
  },
};

export const editorialCurtainVariants: Variants = {
  hidden: {
    opacity: 0.01,
    clipPath: 'inset(6% 0% 0% 0%)',
  },
  visible: {
    opacity: 1,
    clipPath: 'inset(0% 0% 0% 0%)',
    transition: {
      duration: 0.62,
      ease: editorialEase,
    },
  },
};

export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: (customDelay = 0) => ({
    transition: {
      staggerChildren: 0.055,
      delayChildren: customDelay,
    },
  }),
};

export const drawerVariants: Variants = {
  hidden: { opacity: 0, y: -8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: quickTransition,
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.14, ease: editorialEase },
  },
};

export const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: quickTransition },
  exit: { opacity: 0, transition: { duration: 0.14, ease: editorialEase } },
};

export const slideOverRightVariants: Variants = {
  hidden: { x: '100%' },
  visible: {
    x: 0,
    transition: { duration: 0.24, ease: editorialEase },
  },
  exit: {
    x: '100%',
    transition: { duration: 0.17, ease: editorialEase },
  },
};

export const subtleButtonHover = { y: -1.5 };

export const subtleButtonTap = { scale: 0.975, y: 1 };

export const cardHoverLift = { y: -4 };
