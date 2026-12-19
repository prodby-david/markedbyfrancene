export interface ProfileFormCardProps {
  initialName: string;
  initialEmail: string;
  initialPhone: string;
  isSaving: boolean;
  onSaveProfile: (input: { name: string; phone: string }) => Promise<void>;
}

export interface ProfileEditModalProps {
  isOpen: boolean;
  formSession: number;
  initialName: string;
  initialEmail: string;
  initialPhone: string;
  isSaving: boolean;
  onClose: () => void;
  onSaveProfile: (input: { name: string; phone: string }) => Promise<void>;
}

export type ClientOnboardingStepKey =
  | 'verify_email'
  | 'book_session'
  | 'upload_proofs';

export interface ClientOnboardingStepContent {
  key: ClientOnboardingStepKey;
  title: string;
  description: string;
  actionLabel: string;
  to?: string;
}

export interface ClientOnboardingCardProps {
  firstName: string;
  isEmailVerified: boolean;
  isResendingVerification: boolean;
  onResendVerification: () => void;
  onDismiss: () => void;
}

export interface UseClientOnboardingResult {
  isDismissed: boolean;
  dismiss: () => void;
}

export interface EmailVerificationBannerProps {
  isResending: boolean;
  onResendVerification: () => void;
}
