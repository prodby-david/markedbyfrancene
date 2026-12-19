import { Mail } from 'lucide-react';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import type { EmailVerificationBannerProps } from '../../types/clientFeature.types';

export function EmailVerificationBanner({
  isResending,
  onResendVerification,
}: EmailVerificationBannerProps) {
  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-lg border border-champagne/80 bg-sand/50 px-5 py-3.5 text-sm text-espresso sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <Mail
          className="mt-0.5 h-4 w-4 shrink-0 text-rosewood"
          aria-hidden="true"
        />
        <p className="min-w-0 text-xs leading-[1.45] sm:text-sm">
          Verify your email address before placing a final reservation hold.
        </p>
      </div>
      <div className="shrink-0">
        <PortalButton
          variant="secondary"
          size="sm"
          disabled={isResending}
          onClick={onResendVerification}
        >
          {isResending ? 'Sending link…' : 'Resend verification link'}
        </PortalButton>
      </div>
    </div>
  );
}
