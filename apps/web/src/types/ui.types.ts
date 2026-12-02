import type { HTMLMotionProps } from 'motion/react';
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import type { LinkProps } from 'react-router';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'rosewood'
  | 'outlineLight'
  | 'cream';

export type ButtonSize = 'sm' | 'md' | 'lg';

export type BadgeVariant = 'sand' | 'blush' | 'rosewood' | 'espresso' | 'champagne';

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

export interface ButtonProps
  extends HTMLMotionProps<'button'>,
    ButtonStyleOptions {
  children: ReactNode;
}

export interface ButtonLinkProps
  extends Omit<
      LinkProps,
      'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'
    >,
    ButtonStyleOptions {
  children: ReactNode;
}

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

export interface ContainerProps {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'section' | 'header' | 'footer';
}

export interface SkeletonProps {
  className?: string;
}

export interface StarRatingProps {
  rating: number;
  max?: number;
  size?: 'sm' | 'md';
}

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'light' | 'dark';
  compact?: boolean;
}

export interface NavLinkItem {
  label: string;
  to: string;
}

export interface PlaceholderPageProps {
  title: string;
  description: string;
  badgeText: string;
  primaryActionLabel: string;
  primaryActionTo: string;
  secondaryActionLabel?: string;
  secondaryActionTo?: string;
}

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  trailing?: ReactNode;
}

export interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  id: string;
  label: string;
  children: ReactNode;
}

export interface TextareaFieldProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  id: string;
  label: string;
}

export interface CheckboxFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> {
  id: string;
  label: string;
}

export type PortalButtonVariant =
  | 'primary'
  | 'accent'
  | 'secondary'
  | 'quiet'
  | 'danger';

export type PortalButtonSize = 'sm' | 'md';

export interface PortalButtonStyleOptions {
  variant?: PortalButtonVariant;
  size?: PortalButtonSize;
  fullWidth?: boolean;
  className?: string;
}

export interface PortalButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'>,
    PortalButtonStyleOptions {
  children: ReactNode;
}

export interface PortalButtonLinkProps
  extends Omit<LinkProps, 'className'>,
    PortalButtonStyleOptions {
  children: ReactNode;
}

export interface PortalEmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  actionTo?: string;
  compact?: boolean;
  framed?: boolean;
}

export interface PortalPageHeaderProps {
  title: string;
  description: string;
  actions?: ReactNode;
}
