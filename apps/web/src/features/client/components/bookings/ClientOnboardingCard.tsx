import { CalendarCheck, CheckCircle2, Mail, Upload, X } from 'lucide-react';
import {
  PortalButton,
  PortalButtonLink,
} from '../../../../shared/ui/PortalButton';
import { portalCompactIconButtonClassName } from '../../../../shared/ui/portalControlStyles';
import { clientOnboardingSteps } from '../../constants/clientOnboarding';
import type {
  ClientOnboardingCardProps,
  ClientOnboardingStepKey,
} from '../../types/clientFeature.types';

const STEP_ICON_MAP = {
  verify_email: Mail,
  book_session: CalendarCheck,
  upload_proofs: Upload,
} as const satisfies Record<ClientOnboardingStepKey, typeof Mail>;

export function ClientOnboardingCard({
  firstName,
  isEmailVerified,
  isResendingVerification,
  onResendVerification,
  onDismiss,
}: ClientOnboardingCardProps) {
  const completedCount = isEmailVerified ? 1 : 0;
  const heading = firstName
    ? `Welcome, ${firstName}`
    : 'Welcome to Marked by Francene';

  return (
    <section
      aria-label="Getting started with your booking"
      className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm/75 px-5 py-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <h2 className="break-words font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
            {heading}
          </h2>
          <p className="mt-0.5 text-xs text-taupe">
            Follow these steps to lock in your makeup appointment smoothly.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span className="whitespace-nowrap rounded-full bg-sand/70 px-2.5 py-1 text-xs font-medium text-espresso tabular-nums">
            {completedCount} of {clientOnboardingSteps.length} ready
          </span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss getting started guide"
            title="Dismiss"
            className={portalCompactIconButtonClassName}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <ol className="divide-y divide-border-warm/70">
        {clientOnboardingSteps.map((step) => {
          const StepIcon = STEP_ICON_MAP[step.key];
          const isDone = step.key === 'verify_email' && isEmailVerified;

          return (
            <li
              key={step.key}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand/65 text-espresso">
                  {isDone ? (
                    <CheckCircle2
                      className="h-4 w-4 text-rosewood"
                      aria-hidden="true"
                    />
                  ) : (
                    <StepIcon
                      className="h-4 w-4 text-taupe"
                      aria-hidden="true"
                    />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-espresso">
                    {step.title}
                  </p>
                  <p className="mt-0.5 max-w-[60ch] text-xs leading-[1.5] text-pretty text-taupe">
                    {step.description}
                  </p>
                </div>
              </div>

              <div className="shrink-0 pl-11 sm:pl-0">
                {isDone ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sand/70 px-2.5 py-1 text-xs font-medium text-espresso">
                    Ready
                  </span>
                ) : step.key === 'verify_email' ? (
                  <PortalButton
                    variant="secondary"
                    size="sm"
                    disabled={isResendingVerification}
                    onClick={onResendVerification}
                  >
                    {step.actionLabel}
                  </PortalButton>
                ) : step.to ? (
                  <PortalButtonLink
                    to={step.to}
                    variant={step.key === 'book_session' ? 'primary' : 'secondary'}
                    size="sm"
                  >
                    {step.actionLabel}
                  </PortalButtonLink>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
