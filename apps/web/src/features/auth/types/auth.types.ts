import type { ReactNode, RefObject } from 'react';

export type FieldErrors<T extends object> = Partial<Record<keyof T, string>>;

export type AuthFormStatus = 'idle' | 'submitting' | 'success' | 'error';

export type AuthSubmitHandler<T extends object> = (values: T) => Promise<void>;

export interface UseAuthFormOptions {
  resetOnSuccess?: boolean;
}

export interface FormErrorItem {
  fieldId: string;
  message: string;
}

export interface AuthLayoutProps {
  title: string;
  lead: string;
  imageSrc: string;
  imageAlt: string;
  switchPrompt: string;
  switchLabel: string;
  switchTo: string;
  children: ReactNode;
}

export interface PasswordFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  autoComplete: 'current-password' | 'new-password';
  placeholder?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
}

export interface FormErrorSummaryProps {
  items: readonly FormErrorItem[];
  containerRef: RefObject<HTMLDivElement | null>;
}

export interface AuthSubmitButtonProps {
  isSubmitting: boolean;
  idleLabel: string;
  submittingLabel: string;
}
