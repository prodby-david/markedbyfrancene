import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { loginUser } from '../../../api/auth.api';
import { syncAuthSession } from '../../../api/queryClient';
import { CheckboxField } from '../../../components/ui/CheckboxField';
import { TextField } from '../../../components/ui/TextField';
import { notifySuccess } from '../../../lib/toast';
import { resolvePostAuthRedirect } from '../../../routes/routeRedirect';
import type { SignInValues } from '../../../types/api.types';
import { useAuthForm } from '../hooks/useAuthForm';
import {
  buildErrorSummaryItems,
  validateSignIn,
} from '../utils/authValidation';
import { AuthSubmitButton } from './AuthSubmitButton';
import { FormErrorSummary } from './FormErrorSummary';
import { PasswordField } from './PasswordField';

const INITIAL_SIGN_IN_VALUES: SignInValues = {
  email: '',
  password: '',
  remember: false,
};

const SIGN_IN_ERROR_FIELDS: ReadonlyArray<readonly [keyof SignInValues, string]> = [
  ['email', 'signin-email'],
  ['password', 'signin-password'],
];

const SIGN_IN_FIELD_KEYS: ReadonlyArray<keyof SignInValues> =
  SIGN_IN_ERROR_FIELDS.map(([field]) => field);

export function SignInForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const submitSignIn = useCallback(
    async (formValues: SignInValues) => {
      const user = await loginUser(formValues);
      syncAuthSession(queryClient, user);
      notifySuccess('Signed in', `Welcome back, ${user.name}.`);
      void navigate(resolvePostAuthRedirect(location.state, user.role, '/'), {
        replace: true,
      });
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
    INITIAL_SIGN_IN_VALUES,
    validateSignIn,
    submitSignIn,
    SIGN_IN_FIELD_KEYS,
  );

  const isSubmitting = status === 'submitting';
  const summaryItems = submitAttempted
    ? buildErrorSummaryItems(errors, SIGN_IN_ERROR_FIELDS)
    : [];

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <FormErrorSummary items={summaryItems} containerRef={errorSummaryRef} />

      <TextField
        id="signin-email"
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

      <PasswordField
        id="signin-password"
        name="password"
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
        value={values.password}
        onChange={(nextValue) => setFieldValue('password', nextValue)}
        onBlur={() => handleBlur('password')}
        error={errors.password}
        disabled={isSubmitting}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <CheckboxField
          id="signin-remember"
          name="remember"
          label="Remember me"
          checked={values.remember}
          onChange={(event) => setFieldValue('remember', event.target.checked)}
          disabled={isSubmitting}
        />

        <Link
          to="/forgot-password"
          className="text-sm font-medium text-rosewood underline underline-offset-4 transition-colors hover:text-espresso"
        >
          Forgot password?
        </Link>
      </div>

      <AuthSubmitButton
        isSubmitting={isSubmitting}
        idleLabel="Sign in"
        submittingLabel="Signing in…"
      />
    </form>
  );
}
