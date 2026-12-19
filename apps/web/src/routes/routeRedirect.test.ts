import { describe, expect, it } from 'vitest';
import { resolvePostAuthRedirect } from './routeRedirect';

describe('resolvePostAuthRedirect', () => {
  it('returns safe internal destinations matching user role', () => {
    expect(
      resolvePostAuthRedirect({ from: '/book?date=2026-12-20' }, 'client', '/bookings'),
    ).toBe('/book?date=2026-12-20');

    expect(
      resolvePostAuthRedirect({ from: '/admin/bookings?inspect=123' }, 'admin', '/bookings'),
    ).toBe('/admin/bookings?inspect=123');
  });

  it('rejects protocol-relative, backslash, and external URLs', () => {
    for (const unsafe of [
      '//evil.example.test/phish',
      '/\\evil.example.test',
      'https://evil.example.test/phish',
      'javascript:alert(1)',
    ]) {
      expect(
        resolvePostAuthRedirect({ from: unsafe }, 'client', '/bookings'),
      ).toBe('/bookings');
    }
  });

  it('rejects auth loop routes including /reset-password and enforces role isolation', () => {
    for (const authLoop of [
      '/login',
      '/register',
      '/forgot-password',
      '/reset-password?token=abc',
    ]) {
      expect(
        resolvePostAuthRedirect({ from: authLoop }, 'client', '/bookings'),
      ).toBe('/bookings');
    }

    expect(
      resolvePostAuthRedirect({ from: '/admin/bookings' }, 'client', '/bookings'),
    ).toBe('/bookings');

    expect(
      resolvePostAuthRedirect({ from: '/book' }, 'admin', '/bookings'),
    ).toBe('/admin');
  });
});
