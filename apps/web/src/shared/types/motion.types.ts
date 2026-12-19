import type { ReactNode } from 'react';

type RevealVariant = 'fade' | 'curtain';

export interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  mountImmediate?: boolean;
  variant?: RevealVariant;
}

export interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  mountImmediate?: boolean;
}

export interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'li';
}
