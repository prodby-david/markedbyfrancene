import { getApiErrorMessage, getApiFieldErrors } from '../../../api/errors';
import { validateFullName, validatePhMobile } from '../../../lib/validation';
import type { SignInValues, SignUpValues } from '../../../types/api.types';
import type { FieldErrors, FormErrorItem } from '../types/auth.types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

const AUTH_STATUS_MESSAGES: Record<number, string> = {
  401: 'Invalid email or password.',
  404: 'This authentication service is currently unavailable. Please try again later.',
  419: 'Your session expired. Refresh the page and try again.',
};

export function extractAuthApiError<T extends object>(
  error: unknown,
  allowedFields: ReadonlyArray<keyof T>,
): { message: string; fieldErrors: FieldErrors<T> } {
  return {
    message: getApiErrorMessage(
      error,
      'Something went wrong while submitting your request. Please try again.',
      { statusMessages: AUTH_STATUS_MESSAGES, includeFieldError: false },
    ),
    fieldErrors: getApiFieldErrors(error, allowedFields),
  };
}

function validateEmail(email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Enter your email address.';
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Enter an email like name@example.com.';
  }
  return undefined;
}

export function buildErrorSummaryItems<T extends object>(
  errors: FieldErrors<T>,
  fieldIds: ReadonlyArray<readonly [keyof T, string]>,
): FormErrorItem[] {
  const items: FormErrorItem[] = [];
  for (const [field, fieldId] of fieldIds) {
    const message = errors[field];
    if (message) {
      items.push({ fieldId, message });
    }
  }
  return items;
}

export function validateSignIn(
  values: SignInValues,
): FieldErrors<SignInValues> {
  const errors: FieldErrors<SignInValues> = {};

  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  if (!values.password) {
    errors.password = 'Enter your password.';
  }

  return errors;
}

export function validateSignUp(
  values: SignUpValues,
): FieldErrors<SignUpValues> {
  const errors: FieldErrors<SignUpValues> = {};

  const nameError = validateFullName(values.name);
  if (nameError) {
    errors.name = nameError;
  }

  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  const phoneError = validatePhMobile(values.phone);
  if (phoneError) {
    errors.phone = phoneError;
  }

  if (values.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (!values.password_confirmation) {
    errors.password_confirmation = 'Confirm your password.';
  } else if (values.password_confirmation !== values.password) {
    errors.password_confirmation = "Passwords don't match.";
  }

  return errors;
}
