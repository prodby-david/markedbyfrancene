import { toast } from 'sonner';
import { getApiErrorMessage } from '../../api/errors';
import type { NotifyOptions } from '../types/ui.types';

export const TOAST_NAVIGATE_DELAY_MS = 700;

export function waitForToastLead(
  ms: number = TOAST_NAVIGATE_DELAY_MS,
): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function notifySuccess(
  title: string,
  description?: string,
  options?: NotifyOptions,
): void {
  const toastConfig = {
    ...(description ? { description } : {}),
    ...(options?.id ? { id: options.id } : {}),
  };
  toast.success(
    title,
    Object.keys(toastConfig).length > 0 ? toastConfig : undefined,
  );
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
