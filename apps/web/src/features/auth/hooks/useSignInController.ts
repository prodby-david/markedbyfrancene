import { loginUser } from '../../../api/auth.api';
import type { SignInValues } from '../../../shared/types/api.types';
import type { AuthSubmitContext } from '../types/auth.types';
import {
  buildErrorSummaryItems,
  validateSignIn,
} from '../utils/authValidation';
import { useAuthForm } from './useAuthForm';
import { usePostAuthHandoff } from './usePostAuthHandoff';

const INITIAL_SIGN_IN_VALUES: SignInValues = {
  email: '',
  password: '',
  remember: false,
};

const SIGN_IN_ERROR_FIELDS: ReadonlyArray<
  readonly [keyof SignInValues, string]
> = [
  ['email', 'signin-email'],
  ['password', 'signin-password'],
];

const SIGN_IN_FIELD_KEYS: ReadonlyArray<keyof SignInValues> =
  SIGN_IN_ERROR_FIELDS.map(([field]) => field);

export function useSignInController() {
  const { completeAuthHandoff } = usePostAuthHandoff();

  const submitSignIn = async (
    formValues: SignInValues,
    { markSucceeded }: AuthSubmitContext,
  ): Promise<void> => {
    const originPath = window.location.pathname;
    const user = await loginUser(formValues);
    markSucceeded();
    await completeAuthHandoff(
      user,
      { kind: 'login', toastTitle: 'Signed in' },
      originPath,
    );
  };

  const form = useAuthForm(
    INITIAL_SIGN_IN_VALUES,
    validateSignIn,
    submitSignIn,
    SIGN_IN_FIELD_KEYS,
  );

  const isSubmitting = form.status === 'submitting';
  const isSuccess = form.status === 'success';
  const isLocked = isSubmitting || isSuccess;
  const summaryItems = form.submitAttempted
    ? buildErrorSummaryItems(form.errors, SIGN_IN_ERROR_FIELDS)
    : [];

  return {
    ...form,
    isSubmitting,
    isSuccess,
    isLocked,
    summaryItems,
  };
}
