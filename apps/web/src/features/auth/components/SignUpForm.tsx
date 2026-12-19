import { Link } from 'react-router';
import { PHONE_MAX_LENGTH } from '../../../shared/lib/validation';
import { TextField } from '../../../shared/ui/TextField';
import { useSignUpController } from '../hooks/useSignUpController';
import { AuthSubmitButton } from './AuthSubmitButton';
import { FormErrorSummary } from './FormErrorSummary';
import { PasswordField } from './PasswordField';

export function SignUpForm() {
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
    handlePhoneKeyDown,
    handlePhoneBeforeInput,
    handlePhoneChange,
    handlePhonePaste,
  } = useSignUpController();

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
        disabled={isLocked}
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
        disabled={isLocked}
      />

      <TextField
        id="signup-phone"
        name="phone"
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        maxLength={PHONE_MAX_LENGTH}
        pattern="09[0-9]{9}"
        label="Mobile number"
        placeholder="09171234567"
        hint="PH mobile format only (09XXXXXXXXX), 11 digits, no symbols or letters."
        value={values.phone}
        onKeyDown={handlePhoneKeyDown}
        onBeforeInput={handlePhoneBeforeInput}
        onChange={handlePhoneChange}
        onPaste={handlePhonePaste}
        onBlur={() => handleBlur('phone')}
        error={errors.phone}
        disabled={isLocked}
      />

      <PasswordField
        id="signup-password"
        name="password"
        label="Password"
        autoComplete="new-password"
        placeholder="Create a password"
        hint="At least 8 characters with at least one letter and one number."
        value={values.password}
        onChange={(nextValue) => setFieldValue('password', nextValue)}
        onBlur={() => handleBlur('password')}
        error={errors.password}
        disabled={isLocked}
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
        disabled={isLocked}
      />

      <AuthSubmitButton
        isSubmitting={isSubmitting}
        isSuccess={isSuccess}
        idleLabel="Create account"
        submittingLabel="Creating account…"
        successLabel="Account created"
      />

      <p className="text-xs font-normal leading-[1.45] text-taupe">
        We&apos;ll email you a link to verify your address before you can book.
        By creating an account, you agree to our{' '}
        <Link
          to="/terms"
          className="font-medium text-rosewood underline underline-offset-4 transition-colors hover:text-espresso"
        >
          Terms &amp; Conditions
        </Link>{' '}
        and{' '}
        <Link
          to="/privacy"
          className="font-medium text-rosewood underline underline-offset-4 transition-colors hover:text-espresso"
        >
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}
