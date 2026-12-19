import { useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { resetPassword } from '../../../api/auth.api';
import { notifySuccess, waitForToastLead } from '../../../shared/lib/toast';
import { TextField } from '../../../shared/ui/TextField';
import { AuthLayout } from '../components/AuthLayout';
import { AuthSubmitButton } from '../components/AuthSubmitButton';
import { FormErrorSummary } from '../components/FormErrorSummary';
import { PasswordField } from '../components/PasswordField';
import { useAuthForm } from '../hooks/useAuthForm';
import type { FieldErrors } from '../types/auth.types';
import {
  buildErrorSummaryItems,
  validateEmailAddress,
  validateNewPassword,
} from '../utils/authValidation';

interface ResetPasswordValues {
  email: string;
  password: string;
  password_confirmation: string;
}

const ERROR_FIELDS: ReadonlyArray<readonly [keyof ResetPasswordValues, string]> =
  [
    ['email', 'reset-email'],
    ['password', 'reset-password'],
    ['password_confirmation', 'reset-password-confirmation'],
  ];
const FIELD_KEYS: ReadonlyArray<keyof ResetPasswordValues> = ERROR_FIELDS.map(
  ([field]) => field,
);

function validateResetPassword(
  values: ResetPasswordValues,
): FieldErrors<ResetPasswordValues> {
  const errors: FieldErrors<ResetPasswordValues> = {};
  const emailError = validateEmailAddress(values.email);
  if (emailError) {
    errors.email = emailError;
  }
  const passwordError = validateNewPassword(values.password);
  if (passwordError) {
    errors.password = passwordError;
  }
  if (!values.password_confirmation) {
    errors.password_confirmation = 'Confirm your new password.';
  } else if (values.password_confirmation !== values.password) {
    errors.password_confirmation = "Passwords don't match.";
  }
  return errors;
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token')?.trim() ?? '';
  const initialValues = useMemo<ResetPasswordValues>(
    () => ({
      email: searchParams.get('email')?.trim() ?? '',
      password: '',
      password_confirmation: '',
    }),
    [searchParams],
  );

  const form = useAuthForm(
    initialValues,
    validateResetPassword,
    async (values, { markSucceeded }) => {
      const message = await resetPassword({
        token,
        email: values.email,
        password: values.password,
        password_confirmation: values.password_confirmation,
      });
      markSucceeded();
      notifySuccess('Password updated', message);
      await waitForToastLead();
      void navigate('/login', { replace: true });
    },
    FIELD_KEYS,
  );

  const isSubmitting = form.status === 'submitting';
  const isSuccess = form.status === 'success';
  const isLocked = isSubmitting || isSuccess;
  const summaryItems = form.submitAttempted
    ? buildErrorSummaryItems(form.errors, ERROR_FIELDS)
    : [];

  return (
    <AuthLayout
      title="reset password"
      lead="Choose a new password for your Marked by Francene account."
      imageSrc="/images/4.jpg"
      imageAlt="Creative editorial hair and makeup artistry by Marked by Francene"
      switchPrompt="Back to"
      switchLabel="Sign in"
      switchTo="/login"
    >
      {!token ? (
        <div className="space-y-4 rounded-lg border border-border-warm bg-sand/40 p-5 text-sm text-espresso">
          <p>
            This password reset link is missing a valid security token.
            Request a fresh link to continue.
          </p>
          <Link
            to="/forgot-password"
            className="inline-block font-medium text-rosewood underline underline-offset-4 hover:text-espresso"
          >
            Request a new reset link
          </Link>
        </div>
      ) : (
        <form
          onSubmit={form.handleSubmit}
          noValidate
          className="flex flex-col gap-5"
        >
          <FormErrorSummary
            items={summaryItems}
            containerRef={form.errorSummaryRef}
          />

          <TextField
            id="reset-email"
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
            disabled={isLocked}
          />

          <PasswordField
            id="reset-password"
            name="password"
            label="New password"
            autoComplete="new-password"
            placeholder="Create a new password"
            hint="At least 8 characters with at least one letter and one number."
            value={form.values.password}
            onChange={(nextValue) => form.setFieldValue('password', nextValue)}
            onBlur={() => form.handleBlur('password')}
            error={form.errors.password}
            disabled={isLocked}
          />

          <PasswordField
            id="reset-password-confirmation"
            name="password_confirmation"
            label="Confirm new password"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            value={form.values.password_confirmation}
            onChange={(nextValue) =>
              form.setFieldValue('password_confirmation', nextValue)
            }
            onBlur={() => form.handleBlur('password_confirmation')}
            error={form.errors.password_confirmation}
            disabled={isLocked}
          />

          <AuthSubmitButton
            isSubmitting={isSubmitting}
            isSuccess={isSuccess}
            idleLabel="Update password"
            submittingLabel="Updating password…"
            successLabel="Password updated"
          />
        </form>
      )}
    </AuthLayout>
  );
}
