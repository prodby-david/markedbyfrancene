import { useState } from 'react';
import { requestPasswordReset } from '../../../api/auth.api';
import { notifySuccess } from '../../../shared/lib/toast';
import { TextField } from '../../../shared/ui/TextField';
import { AuthLayout } from '../components/AuthLayout';
import { AuthSubmitButton } from '../components/AuthSubmitButton';
import { FormErrorSummary } from '../components/FormErrorSummary';
import { useAuthForm } from '../hooks/useAuthForm';
import type { FieldErrors } from '../types/auth.types';
import {
  buildErrorSummaryItems,
  validateEmailAddress,
} from '../utils/authValidation';

interface ForgotPasswordValues {
  email: string;
}

const INITIAL_VALUES: ForgotPasswordValues = { email: '' };
const ERROR_FIELDS: ReadonlyArray<readonly [keyof ForgotPasswordValues, string]> =
  [['email', 'forgot-email']];
const FIELD_KEYS: ReadonlyArray<keyof ForgotPasswordValues> = ['email'];

function validateForgotPassword(
  values: ForgotPasswordValues,
): FieldErrors<ForgotPasswordValues> {
  const emailError = validateEmailAddress(values.email);
  return emailError ? { email: emailError } : {};
}

export function ForgotPasswordPage() {
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const form = useAuthForm(
    INITIAL_VALUES,
    validateForgotPassword,
    async (values, { markSucceeded }) => {
      const message = await requestPasswordReset(values.email);
      markSucceeded();
      setSentMessage(message);
      notifySuccess('Reset instructions sent', message);
    },
    FIELD_KEYS,
  );

  const isSubmitting = form.status === 'submitting';
  const isSuccess = form.status === 'success';
  const summaryItems = form.submitAttempted
    ? buildErrorSummaryItems(form.errors, ERROR_FIELDS)
    : [];

  return (
    <AuthLayout
      title="forgot password"
      lead="Enter your account email and we will send a link to choose a new password."
      imageSrc="/images/4.jpg"
      imageAlt="Creative editorial hair and makeup artistry by Marked by Francene"
      switchPrompt="Remembered your password?"
      switchLabel="Back to sign in"
      switchTo="/login"
    >
      <form
        onSubmit={form.handleSubmit}
        noValidate
        className="flex flex-col gap-5"
      >
        <FormErrorSummary
          items={summaryItems}
          containerRef={form.errorSummaryRef}
        />

        {sentMessage && (
          <div
            role="status"
            className="rounded-lg border border-champagne/80 bg-sand/50 px-4 py-3 text-sm text-espresso"
          >
            {sentMessage}
          </div>
        )}

        <TextField
          id="forgot-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          label="Email address"
          placeholder="you@example.com"
          value={form.values.email}
          onChange={(event) => form.setFieldValue('email', event.target.value)}
          onBlur={() => form.handleBlur('email')}
          error={form.errors.email}
          disabled={isSubmitting}
        />

        <AuthSubmitButton
          isSubmitting={isSubmitting}
          isSuccess={isSuccess}
          idleLabel="Send reset link"
          submittingLabel="Sending link…"
          successLabel="Reset link sent"
        />
      </form>
    </AuthLayout>
  );
}
