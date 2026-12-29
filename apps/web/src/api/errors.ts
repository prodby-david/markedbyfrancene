import axios from 'axios';
import type { ApiValidationErrorResponse } from '../shared/types/api.types';

const NETWORK_ERROR_MESSAGE =
  'Unable to reach the server right now. Check your connection and try again.';

const DEFAULT_STATUS_MESSAGES: Record<number, string> = {
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested endpoint or record is currently unavailable.',
  419: 'Your session expired. Refresh the page and try again.',
};

export function isApiErrorStatus(
  error: unknown,
  ...statuses: number[]
): boolean {
  return (
    axios.isAxiosError(error) &&
    error.response !== undefined &&
    statuses.includes(error.response.status)
  );
}

export function isExpiredHoldConflict(error: unknown): boolean {
  if (!isApiErrorStatus(error, 409) || !axios.isAxiosError<ApiValidationErrorResponse>(error)) {
    return false;
  }
  return Boolean(error.response?.data?.errors?.hold_expired);
}

export function getApiFieldErrors<T extends object>(
  error: unknown,
  allowedFields: ReadonlyArray<keyof T>,
): Partial<Record<keyof T, string>> {
  const fieldErrors: Partial<Record<keyof T, string>> = {};
  if (!axios.isAxiosError<ApiValidationErrorResponse>(error)) {
    return fieldErrors;
  }

  const responseErrors = error.response?.data?.errors;
  if (!responseErrors) {
    return fieldErrors;
  }

  for (const field of allowedFields) {
    const messages = responseErrors[String(field)];
    if (Array.isArray(messages) && messages[0]?.trim()) {
      fieldErrors[field] = messages[0].trim();
    }
  }
  return fieldErrors;
}

export function getApiErrorMessage(
  error: unknown,
  fallback: string,
  options?: {
    statusMessages?: Readonly<Record<number, string>>;
    includeFieldError?: boolean;
  },
): string {
  const includeFieldError = options?.includeFieldError ?? true;
  const statusMessages = options?.statusMessages ?? DEFAULT_STATUS_MESSAGES;

  if (axios.isAxiosError<ApiValidationErrorResponse>(error)) {
    if (includeFieldError) {
      const fieldErrors = error.response?.data?.errors;
      if (fieldErrors) {
        for (const messages of Object.values(fieldErrors)) {
          if (Array.isArray(messages) && messages[0]?.trim()) {
            return messages[0].trim();
          }
        }
      }
    }

    const serverMessage = error.response?.data?.message?.trim();
    if (serverMessage) {
      return serverMessage;
    }

    if (!error.response) {
      return NETWORK_ERROR_MESSAGE;
    }

    return statusMessages[error.response.status] ?? fallback;
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message.trim();
  }

  return fallback;
}
