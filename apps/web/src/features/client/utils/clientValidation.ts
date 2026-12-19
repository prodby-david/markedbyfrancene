import {
  IMAGE_MIME_TYPES,
  MAX_UPLOAD_BYTES,
  validateFullName,
  validatePhMobile,
} from '../../../shared/lib/validation';
import type { UpdateProfilePayload } from '../../../shared/types/client.types';

const DEPOSIT_MIME_TYPES = new Set([...IMAGE_MIME_TYPES, 'application/pdf']);
const MAX_INSPO_COUNT = 5;

export function validateDepositFile(file: File): string | null {
  if (!DEPOSIT_MIME_TYPES.has(file.type)) {
    return 'Upload a JPEG, PNG, WEBP image or PDF receipt.';
  }
  if (file.size < 1) {
    return 'Selected receipt file is empty.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'Receipt file must be 5 MB or smaller.';
  }
  return null;
}

export function validateInspoFile(
  file: File,
  currentCount: number,
): string | null {
  if (currentCount >= MAX_INSPO_COUNT) {
    return `You can attach up to ${MAX_INSPO_COUNT} inspiration photos per booking.`;
  }
  if (!IMAGE_MIME_TYPES.has(file.type)) {
    return 'Only JPEG, PNG, or WEBP inspiration images are accepted.';
  }
  if (file.size < 1) {
    return 'Selected inspiration image is empty.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'Inspiration image must be 5 MB or smaller.';
  }
  return null;
}

export function validateClientProfile(input: UpdateProfilePayload): {
  name?: string;
  phone?: string;
} {
  const errors: { name?: string; phone?: string } = {};
  const nameError = validateFullName(input.name);
  if (nameError) {
    errors.name = nameError;
  }
  const phoneError = validatePhMobile(input.phone);
  if (phoneError) {
    errors.phone = phoneError;
  }
  return errors;
}
