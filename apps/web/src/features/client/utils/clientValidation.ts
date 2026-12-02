import {
  IMAGE_MIME_TYPES,
  MAX_UPLOAD_BYTES,
  validateFullName,
  validatePhMobile,
} from '../../../lib/validation';
import type { UpdateProfilePayload } from '../../../types/client.types';

const DEPOSIT_MIME_TYPES = new Set([...IMAGE_MIME_TYPES, 'application/pdf']);
const MAX_INSPO_COUNT = 5;

export function validateDepositFile(file: File): string | null {
  if (!DEPOSIT_MIME_TYPES.has(file.type)) {
    return 'Upload a JPEG, PNG, WEBP image or PDF receipt.';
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

export function validateClientReview(
  rating: number,
  comment: string,
): string | null {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return 'Select a star rating from 1 to 5.';
  }
  const trimmed = comment.trim();
  if (trimmed.length < 10) {
    return 'Write at least 10 characters sharing how your session went.';
  }
  if (trimmed.length > 1000) {
    return 'Review must be 1,000 characters or fewer.';
  }
  return null;
}
