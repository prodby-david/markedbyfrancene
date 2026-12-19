import { registerClient } from '../../../api/auth.api';
import { usePhMobileInput } from '../../../shared/hooks/usePhMobileInput';
import type { SignUpValues } from '../../../shared/types/api.types';
import type { AuthSubmitContext } from '../types/auth.types';
import {
  buildErrorSummaryItems,
  validateSignUp,
} from '../utils/authValidation';
import { useAuthForm } from './useAuthForm';
import { usePostAuthHandoff } from './usePostAuthHandoff';

const INITIAL_SIGN_UP_VALUES: SignUpValues = {
  name: '',
  email: '',
  phone: '',
  password: '',
  password_confirmation: '',
};

const SIGN_UP_ERROR_FIELDS: ReadonlyArray<
  readonly [keyof SignUpValues, string]
> = [
  ['name', 'signup-name'],
  ['email', 'signup-email'],
  ['phone', 'signup-phone'],
  ['password', 'signup-password'],
  ['password_confirmation', 'signup-password-confirmation'],
];

const SIGN_UP_FIELD_KEYS: ReadonlyArray<keyof SignUpValues> =
  SIGN_UP_ERROR_FIELDS.map(([field]) => field);

export function useSignUpController() {
  const { completeAuthHandoff } = usePostAuthHandoff();

  const submitSignUp = async (
    formValues: SignUpValues,
    { markSucceeded }: AuthSubmitContext,
  ): Promise<void> => {
    const originPath = window.location.pathname;
    const user = await registerClient(formValues);
    markSucceeded();
    await completeAuthHandoff(
      user,
      {
        kind: 'register',
        toastTitle: 'Account created',
        toastDescription:
          'Check your email for a verification link before booking.',
      },
      originPath,
    );
  };

  const form = useAuthForm(
    INITIAL_SIGN_UP_VALUES,
    validateSignUp,
    submitSignUp,
    SIGN_UP_FIELD_KEYS,
  );

  const phoneInputHandlers = usePhMobileInput({
    value: form.values.phone,
    onValueChange: (nextPhone) => form.setFieldValue('phone', nextPhone),
    onLiveError: (liveError) => {
      if (liveError) {
        form.setFieldError('phone', liveError);
      } else if (!form.submitAttempted && !form.touched.phone) {
        form.setFieldError('phone', undefined);
      }
    },
  });

  const isSubmitting = form.status === 'submitting';
  const isSuccess = form.status === 'success';
  const isLocked = isSubmitting || isSuccess;
  const summaryItems = form.submitAttempted
    ? buildErrorSummaryItems(form.errors, SIGN_UP_ERROR_FIELDS)
    : [];

  return {
    ...form,
    isSubmitting,
    isSuccess,
    isLocked,
    summaryItems,
    handlePhoneKeyDown: phoneInputHandlers.onKeyDown,
    handlePhoneBeforeInput: phoneInputHandlers.onBeforeInput,
    handlePhoneChange: phoneInputHandlers.onChange,
    handlePhonePaste: phoneInputHandlers.onPaste,
  };
}
