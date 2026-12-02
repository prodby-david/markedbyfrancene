const PH_MOBILE_PATTERN = /^(\+63|0)9\d{9}$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_NAME_LENGTH = 120;

export const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s-]/g, '');
}

export function validateFullName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Enter your full name.';
  }
  if (trimmed.length > MAX_NAME_LENGTH) {
    return `Full name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }
  return undefined;
}

export function validatePhMobile(phone: string): string | undefined {
  const normalized = normalizePhone(phone);
  if (!normalized || !PH_MOBILE_PATTERN.test(normalized)) {
    return 'Enter a mobile number like 0917 123 4567.';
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
