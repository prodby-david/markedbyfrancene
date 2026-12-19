import type { HTMLMotionProps } from 'motion/react';
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  Ref,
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

export type SkeletonTone = 'light' | 'dark';

export interface SkeletonProps {
  className?: string;
  tone?: SkeletonTone;
}

export interface PortalPageHeaderSkeletonProps {
  hasDescription?: boolean;
  actionCount?: number;
}

export interface StatStripSkeletonProps {
  columns?: 2 | 3 | 4;
  showHint?: boolean;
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

export interface CopyIconSwapProps {
  copied: boolean;
  sizeClassName?: string;
  idleClassName?: string;
  copiedClassName?: string;
}

export interface NotifyOptions {
  id?: string;
}

export type PortalModalSize = 'sm' | 'md' | 'lg' | 'xl';

export interface PortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: PortalModalSize;
  footer?: ReactNode;
  children: ReactNode;
}

export type PortalBrandMarkSize = 'sm' | 'md';

export interface PortalBrandMarkProps {
  to: string;
  ariaLabel: string;
  size?: PortalBrandMarkSize;
  showText?: boolean;
  subtitle?: string;
  collapsed?: boolean;
  className?: string;
  onClick?: () => void;
}

export type CalendarToneKey =
  | 'open'
  | 'custom'
  | 'selected'
  | 'closed'
  | 'rest'
  | 'past';

export interface CalendarToneStyle {
  numberClassName: string;
  cellClassName: string;
  compactCellClassName: string;
  sampleChipClassName: string;
}

export interface CalendarLegendItem {
  key: string;
  tone: CalendarToneKey;
  sampleDayNumber: string;
  label: string;
}

export interface CalendarColorLegendProps {
  items: readonly CalendarLegendItem[];
  ariaLabel?: string;
  compact?: boolean;
  className?: string;
}

export interface UsePortalSidebarOptions {
  storageKey: string;
  enableCollapseShortcut?: boolean;
}

export interface UsePortalSidebarReturn {
  isCollapsed: boolean;
  toggleCollapsed: () => void;
  isMobileOpen: boolean;
  openMobile: () => void;
  closeMobile: () => void;
  toggleMobile: () => void;
}

export interface PortalSidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  brandTo: string;
  brandAriaLabel: string;
  brandSubtitle?: string;
  dialogAriaLabel: string;
  closeAriaLabel: string;
  children: ReactNode;
  footer?: ReactNode;
}

export type PortalInputFieldSize = 'sm' | 'md';

export interface PortalInputFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'size' | 'className'> {
  id: string;
  label: string;
  size?: PortalInputFieldSize;
  hideLabel?: boolean;
  className?: string;
  inputClassName?: string;
}

export interface PortalSearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type' | 'className'> {
  id: string;
  label: string;
  className?: string;
  inputClassName?: string;
}

export type PortalFilePickerVariant = 'dashed' | 'field' | 'solid';

export interface PortalFilePickerProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'> {
  label: string;
  icon?: ReactNode;
  variant?: PortalFilePickerVariant;
  inputRef?: Ref<HTMLInputElement>;
  className?: string;
}
