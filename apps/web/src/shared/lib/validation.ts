export const PHONE_MAX_LENGTH = 11;

const PH_MOBILE_PATTERN = /^09\d{9}$/;
const DIGITS_ONLY_PATTERN = /^\d+$/;
const NON_DIGIT_PATTERN = /\D/;
const SINGLE_DIGIT_PATTERN = /^[0-9]$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_NAME_LENGTH = 120;

const ALLOWED_PHONE_CONTROL_KEYS = new Set([
  'Backspace',
  'Delete',
  'Tab',
  'Enter',
  'Escape',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'Shift',
  'Alt',
  'Control',
  'Meta',
  'CapsLock',
]);

const PH_MOBILE_FORMAT_ERROR =
  'Enter a valid 11-digit PH mobile number starting with 09 (e.g. 09171234567).';
const PH_MOBILE_DIGITS_ONLY_ERROR =
  'Use digits only (0-9). Symbols and letters are not allowed.';
const PH_MOBILE_PREFIX_ERROR =
  'PH mobile numbers must start with 09 (e.g. 09171234567).';

interface PhoneKeyDownEventLike {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey?: boolean;
}

export const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export function hasNonDigitCharacters(raw: string): boolean {
  return NON_DIGIT_PATTERN.test(raw);
}

export function sanitizeContactNumber(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('639')) {
    digits = `0${digits.slice(2)}`;
  }
  return digits.slice(0, PHONE_MAX_LENGTH);
}

function shouldBlockPhoneKey(key: string, hasModifier: boolean): boolean {
  if (hasModifier) {
    return false;
  }
  if (ALLOWED_PHONE_CONTROL_KEYS.has(key)) {
    return false;
  }
  return !SINGLE_DIGIT_PATTERN.test(key);
}

export function isAllowedPhoneKeyDown(event: PhoneKeyDownEventLike): boolean {
  return !shouldBlockPhoneKey(
    event.key,
    event.ctrlKey || event.metaKey || Boolean(event.altKey),
  );
}

export function mergePastedContactNumber(
  currentValue: string,
  pastedText: string,
  selectionStart: number | null,
  selectionEnd: number | null,
): string {
  const start = selectionStart ?? currentValue.length;
  const end = selectionEnd ?? currentValue.length;
  return sanitizeContactNumber(
    `${currentValue.slice(0, start)}${pastedText}${currentValue.slice(end)}`,
  );
}

export function validateFullName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Enter your full name.';
  }
  if (trimmed.length < 2) {
    return 'Full name must be at least 2 characters.';
  }
  if (trimmed.length > MAX_NAME_LENGTH) {
    return `Full name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }
  return undefined;
}

export function validatePhMobileLive(
  phone: string,
  hadNonDigitInput = false,
): string | undefined {
  if (
    hadNonDigitInput ||
    (phone.length > 0 && !DIGITS_ONLY_PATTERN.test(phone))
  ) {
    return PH_MOBILE_DIGITS_ONLY_ERROR;
  }
  if (!phone) {
    return undefined;
  }
  if (phone.length === 1 && phone !== '0') {
    return PH_MOBILE_PREFIX_ERROR;
  }
  if (phone.length >= 2 && !phone.startsWith('09')) {
    return PH_MOBILE_PREFIX_ERROR;
  }
  if (phone.length > PHONE_MAX_LENGTH) {
    return PH_MOBILE_FORMAT_ERROR;
  }
  return undefined;
}

export function validatePhMobile(phone: string): string | undefined {
  if (!phone) {
    return PH_MOBILE_FORMAT_ERROR;
  }
  if (!DIGITS_ONLY_PATTERN.test(phone)) {
    return PH_MOBILE_DIGITS_ONLY_ERROR;
  }
  if (phone.length > PHONE_MAX_LENGTH) {
    return PH_MOBILE_FORMAT_ERROR;
  }
  if (!phone.startsWith('09')) {
    return PH_MOBILE_FORMAT_ERROR;
  }
  if (!PH_MOBILE_PATTERN.test(phone)) {
    return PH_MOBILE_FORMAT_ERROR;
  }
  return undefined;
}

export function parseUuid(raw: string | null | undefined): string | null {
  if (!raw) {
    return null;
  }
  const trimmed = raw.trim();
  return UUID_PATTERN.test(trimmed) ? trimmed.toLowerCase() : null;
}
