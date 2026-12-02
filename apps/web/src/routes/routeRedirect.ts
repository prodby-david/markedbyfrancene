import type { AuthUser } from '../types/api.types';
import type { RedirectLocationState } from './route.types';

const AUTH_PATHS = new Set(['/login', '/register', '/forgot-password']);
const CLIENT_ONLY_PREFIXES = [
  '/bookings',
  '/book',
  '/loyalty',
  '/profile',
  '/dashboard',
];

function isClientOnlyPath(pathname: string): boolean {
  return CLIENT_ONLY_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function resolvePostAuthRedirect(
  state: unknown,
  role: AuthUser['role'],
  defaultClientPath: string,
): string {
  const fallback = role === 'admin' ? '/admin' : defaultClientPath;
  if (typeof state !== 'object' || state === null) {
    return fallback;
  }
  const raw = (state as RedirectLocationState).from;
  if (typeof raw !== 'string' || !raw.startsWith('/') || raw.startsWith('//')) {
    return fallback;
  }
  const pathname = raw.split(/[?#]/, 1)[0];
  if (AUTH_PATHS.has(pathname)) {
    return fallback;
  }
  if (
    role !== 'admin' &&
    (pathname === '/admin' || pathname.startsWith('/admin/'))
  ) {
    return fallback;
  }
  if (role === 'admin' && isClientOnlyPath(pathname)) {
    return fallback;
  }
  return raw;
}
