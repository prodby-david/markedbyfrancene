import { Link } from 'react-router';
import { CheckboxField } from '../../../shared/ui/CheckboxField';
import { TextField } from '../../../shared/ui/TextField';
import { useSignInController } from '../hooks/useSignInController';
import { AuthSubmitButton } from './AuthSubmitButton';
import { FormErrorSummary } from './FormErrorSummary';
import { PasswordField } from './PasswordField';

export function SignInForm() {
  const {
    values,
    errors,
    isSubmitting,
    isSuccess,
    isLocked,
    summaryItems,
    errorSummaryRef,
    setFieldValue,
    handleBlur,
    handleSubmit,
  } = useSignInController();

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
        disabled={isLocked}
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
        disabled={isLocked}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <CheckboxField
          id="signin-remember"
          name="remember"
          label="Remember me"
          checked={values.remember}
          onChange={(event) => setFieldValue('remember', event.target.checked)}
          disabled={isLocked}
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
        isSuccess={isSuccess}
        idleLabel="Sign in"
        submittingLabel="Signing in…"
        successLabel="Signed in"
      />
    </form>
  );
}
