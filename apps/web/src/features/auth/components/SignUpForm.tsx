import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { registerClient } from '../../../api/auth.api';
import { syncAuthSession } from '../../../api/queryClient';
import { TextField } from '../../../components/ui/TextField';
import { notifySuccess } from '../../../lib/toast';
import { resolvePostAuthRedirect } from '../../../routes/routeRedirect';
import type { SignUpValues } from '../../../types/api.types';
import { useAuthForm } from '../hooks/useAuthForm';
import {
  buildErrorSummaryItems,
  validateSignUp,
} from '../utils/authValidation';
import { AuthSubmitButton } from './AuthSubmitButton';
import { FormErrorSummary } from './FormErrorSummary';
import { PasswordField } from './PasswordField';

const INITIAL_SIGN_UP_VALUES: SignUpValues = {
  name: '',
  email: '',
  phone: '',
  password: '',
  password_confirmation: '',
};

const SIGN_UP_ERROR_FIELDS: ReadonlyArray<readonly [keyof SignUpValues, string]> = [
  ['name', 'signup-name'],
  ['email', 'signup-email'],
  ['phone', 'signup-phone'],
  ['password', 'signup-password'],
  ['password_confirmation', 'signup-password-confirmation'],
];

const SIGN_UP_FIELD_KEYS: ReadonlyArray<keyof SignUpValues> =
  SIGN_UP_ERROR_FIELDS.map(([field]) => field);

const SIGN_UP_FORM_OPTIONS = { resetOnSuccess: true } as const;

export function SignUpForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const handleSignUpSubmit = useCallback(
    async (formValues: SignUpValues): Promise<void> => {
      const user = await registerClient(formValues);
      syncAuthSession(queryClient, user);
      notifySuccess(
        'Account created',
        'Check your email for a verification link before booking.',
      );
      void navigate(
        resolvePostAuthRedirect(location.state, user.role, '/bookings'),
        { replace: true },
      );
    },
    [location.state, navigate, queryClient],
  );

  const {
    values,
    errors,
    submitAttempted,
    status,
    errorSummaryRef,
    setFieldValue,
    handleBlur,
    handleSubmit,
  } = useAuthForm(
    INITIAL_SIGN_UP_VALUES,
    validateSignUp,
    handleSignUpSubmit,
    SIGN_UP_FIELD_KEYS,
    SIGN_UP_FORM_OPTIONS,
  );

  const isSubmitting = status === 'submitting';
  const summaryItems = submitAttempted
    ? buildErrorSummaryItems(errors, SIGN_UP_ERROR_FIELDS)
    : [];

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <FormErrorSummary items={summaryItems} containerRef={errorSummaryRef} />

      <TextField
        id="signup-name"
        name="name"
        type="text"
        autoComplete="name"
        label="Full name"
        placeholder="Maria Clara Santos"
        value={values.name}
        onChange={(event) => setFieldValue('name', event.target.value)}
        onBlur={() => handleBlur('name')}
        error={errors.name}
        disabled={isSubmitting}
      />

      <TextField
        id="signup-email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        label="Email address"
        placeholder="you@example.com"
        value={values.email}
        onChange={(event) => setFieldValue('email', event.target.value)}
        onBlur={() => handleBlur('email')}
        error={errors.email}
        disabled={isSubmitting}
      />

      <TextField
        id="signup-phone"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        label="Mobile number"
        placeholder="0917 123 4567"
        hint="We'll text appointment updates here."
        value={values.phone}
        onChange={(event) => setFieldValue('phone', event.target.value)}
        onBlur={() => handleBlur('phone')}
        error={errors.phone}
        disabled={isSubmitting}
      />

      <PasswordField
        id="signup-password"
        name="password"
        label="Password"
        autoComplete="new-password"
        placeholder="Create a password"
        hint="At least 8 characters."
        value={values.password}
        onChange={(nextValue) => setFieldValue('password', nextValue)}
        onBlur={() => handleBlur('password')}
        error={errors.password}
        disabled={isSubmitting}
      />

      <PasswordField
        id="signup-password-confirmation"
        name="password_confirmation"
        label="Confirm password"
        autoComplete="new-password"
        placeholder="Re-enter your password"
        value={values.password_confirmation}
        onChange={(nextValue) =>
          setFieldValue('password_confirmation', nextValue)
        }
        onBlur={() => handleBlur('password_confirmation')}
        error={errors.password_confirmation}
        disabled={isSubmitting}
      />

      <AuthSubmitButton
        isSubmitting={isSubmitting}
        idleLabel="Create account"
        submittingLabel="Creating account…"
      />

      <p className="text-xs leading-relaxed text-taupe">
        We&apos;ll email you a link to verify your address before you can book.
      </p>
    </form>
  );
}
