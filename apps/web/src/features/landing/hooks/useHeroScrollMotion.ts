import { useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';

export function useHeroScrollMotion() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const portraitY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['0%', '10%'],
  );

  const portraitScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1.02, 1.09],
  );

  return {
    sectionRef,
    portraitY,
    portraitScale,
  };
}
