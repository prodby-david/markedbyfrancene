import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { notifyError } from '../../../shared/lib/toast';
import type {
  AuthFormStatus,
  AuthSubmitHandler,
  FieldErrors,
} from '../types/auth.types';
import { extractAuthApiError } from '../utils/authValidation';

export function useAuthForm<T extends object>(
  initialValues: T,
  validate: (values: T) => FieldErrors<T>,
  onSubmit: AuthSubmitHandler<T>,
  fieldKeys: ReadonlyArray<keyof T>,
) {
  const [values, setValues] = useState<T>(initialValues);
  const valuesRef = useRef<T>(initialValues);
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [errors, setErrors] = useState<FieldErrors<T>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [status, setStatus] = useState<AuthFormStatus>('idle');
  const errorSummaryRef = useRef<HTMLDivElement | null>(null);

  const setFieldValue = <K extends keyof T>(field: K, value: T[K]) => {
    const next = { ...valuesRef.current, [field]: value };
    valuesRef.current = next;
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
  };

  const setFieldError = <K extends keyof T>(
    field: K,
    message: string | undefined,
  ) => {
    setErrors((prevErrors) => {
      if (prevErrors[field] === message) {
        return prevErrors;
      }
      return {
        ...prevErrors,
        [field]: message,
      };
    });
  };

  const handleBlur = <K extends keyof T>(field: K) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validate(valuesRef.current);
    setErrors((prevErrors) => ({
      ...prevErrors,
      [field]: nextErrors[field],
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'submitting' || status === 'success') {
      return;
    }

    const currentValues = valuesRef.current;
    setSubmitAttempted(true);
    const nextErrors = validate(currentValues);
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
      await onSubmit(currentValues, {
        markSucceeded: () => setStatus('success'),
      });
      setStatus('success');
    } catch (error) {
      const { message, fieldErrors } = extractAuthApiError<T>(error, fieldKeys);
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
  };

  return {
    values,
    touched,
    errors,
    submitAttempted,
    status,
    errorSummaryRef,
    setFieldValue,
    setFieldError,
    handleBlur,
    handleSubmit,
  };
}
