import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { notifyError } from '../../../lib/toast';
import type {
  AuthFormStatus,
  AuthSubmitHandler,
  FieldErrors,
  UseAuthFormOptions,
} from '../types/auth.types';
import { extractAuthApiError } from '../utils/authValidation';

export function useAuthForm<T extends object>(
  initialValues: T,
  validate: (values: T) => FieldErrors<T>,
  onSubmit: AuthSubmitHandler<T>,
  fieldKeys: ReadonlyArray<keyof T>,
  options?: UseAuthFormOptions,
) {
  const [values, setValues] = useState<T>(initialValues);
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [errors, setErrors] = useState<FieldErrors<T>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [status, setStatus] = useState<AuthFormStatus>('idle');
  const errorSummaryRef = useRef<HTMLDivElement | null>(null);
  const isMountedRef = useRef(true);
  const resetOnSuccess = Boolean(options?.resetOnSuccess);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const setFieldValue = useCallback(
    <K extends keyof T>(field: K, value: T[K]) => {
      const next = { ...values, [field]: value };
      setValues(next);

      if (submitAttempted) {
        setErrors(validate(next));
      } else if (touched[field]) {
        const nextErrors = validate(next);
        setErrors((prevErrors) => {
          const updated: FieldErrors<T> = { ...prevErrors };
          for (const key of Object.keys(touched) as Array<keyof T>) {
            if (touched[key]) {
              updated[key] = nextErrors[key];
            }
          }
          return updated;
        });
      }

      if (status !== 'idle') {
        setStatus('idle');
      }
    },
    [status, submitAttempted, touched, validate, values],
  );

  const handleBlur = useCallback(
    <K extends keyof T>(field: K) => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      const nextErrors = validate(values);
      setErrors((prevErrors) => ({
        ...prevErrors,
        [field]: nextErrors[field],
      }));
    },
    [validate, values],
  );

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (status === 'submitting') {
        return;
      }

      setSubmitAttempted(true);
      const nextErrors = validate(values);
      setErrors(nextErrors);

      if (Object.values(nextErrors).some(Boolean)) {
        setStatus('idle');
        window.requestAnimationFrame(() => {
          errorSummaryRef.current?.focus();
        });
        return;
      }

      setStatus('submitting');
      try {
        await onSubmit(values);
        if (!isMountedRef.current) {
          return;
        }
        if (resetOnSuccess) {
          setValues(initialValues);
          setTouched({});
          setErrors({});
          setSubmitAttempted(false);
        }
        setStatus('success');
      } catch (error) {
        const { message, fieldErrors } = extractAuthApiError<T>(
          error,
          fieldKeys,
        );
        if (!isMountedRef.current) {
          return;
        }
        const hasFieldErrors = Object.values(fieldErrors).some(Boolean);
        if (hasFieldErrors) {
          setErrors((prevErrors) => ({
            ...prevErrors,
            ...fieldErrors,
          }));
          window.requestAnimationFrame(() => {
            errorSummaryRef.current?.focus();
          });
        }
        notifyError('Unable to continue', message);
        setStatus('error');
      }
    },
    [
      fieldKeys,
      initialValues,
      onSubmit,
      resetOnSuccess,
      status,
      validate,
      values,
    ],
  );

  return {
    values,
    errors,
    submitAttempted,
    status,
    errorSummaryRef,
    setFieldValue,
    handleBlur,
    handleSubmit,
  };
}
