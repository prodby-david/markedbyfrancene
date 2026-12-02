import { toast } from 'sonner';
import { getApiErrorMessage } from '../api/errors';

export function notifySuccess(title: string, description?: string): void {
  toast.success(title, description ? { description } : undefined);
}

export function notifyInfo(title: string, description?: string): void {
  toast.info(title, description ? { description } : undefined);
}

export function notifyError(title: string, description?: string): void {
  toast.error(
    title,
    description ? { description, duration: 5500 } : { duration: 5500 },
  );
}

export function notifyApiError(
  title: string,
  error: unknown,
  fallback = 'Please try again.',
): void {
  notifyError(title, getApiErrorMessage(error, fallback));
}
