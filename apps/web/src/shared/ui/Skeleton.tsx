import { cn } from '../lib/cn';
import type { SkeletonProps, SkeletonTone } from '../types/ui.types';

const toneClasses: Record<SkeletonTone, string> = {
  light: 'bg-sand',
  dark: 'bg-cream/15',
};

export function Skeleton({ className, tone = 'light' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse motion-reduce:animate-none rounded-md',
        toneClasses[tone],
        className,
      )}
    />
  );
}
