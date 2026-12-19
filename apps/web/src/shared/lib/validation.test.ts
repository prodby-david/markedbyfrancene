import { describe, expect, it } from 'vitest';
import {
  mergePastedContactNumber,
  parseUuid,
  sanitizeContactNumber,
  validateFullName,
  validatePhMobile,
  validatePhMobileLive,
} from './validation';

describe('validation helpers', () => {
  it('sanitizes +639 and 639 prefixes into 09 format capped at 11 digits', () => {
    expect(sanitizeContactNumber('+63 917-123-4567')).toBe('09171234567');
    expect(sanitizeContactNumber('63918123456789')).toBe('09181234567');
    expect(sanitizeContactNumber('0919 111 2222')).toBe('09191112222');
  });

  it('merges pasted contact numbers cleanly around cursor selections', () => {
    expect(mergePastedContactNumber('09170000000', '+639181234567', 0, 11)).toBe(
      '09181234567',
    );
  });

  it('validates full name bounds including minimum 2 characters', () => {
    expect(validateFullName('   ')).toBe('Enter your full name.');
    expect(validateFullName('A')).toBe(
      'Full name must be at least 2 characters.',
    );
    expect(validateFullName('An')).toBeUndefined();
    expect(validateFullName('A'.repeat(121))).toContain('120 characters or fewer');
  });

  it('validates PH mobile live and final states', () => {
    expect(validatePhMobileLive('', true)).toContain('digits only');
    expect(validatePhMobileLive('1')).toContain('start with 09');
    expect(validatePhMobileLive('08')).toContain('start with 09');
    expect(validatePhMobileLive('0917')).toBeUndefined();

    expect(validatePhMobile('09171234567')).toBeUndefined();
    expect(validatePhMobile('0917123456')).toContain('11-digit PH mobile');
  });

  it('parses and normalizes valid UUID strings', () => {
    const raw = '  0195A000-0000-7000-8000-000000000001 ';
    expect(parseUuid(raw)).toBe('0195a000-0000-7000-8000-000000000001');
    expect(parseUuid('not-a-uuid')).toBeNull();
  });
});
