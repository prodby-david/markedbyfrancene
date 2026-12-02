import { normalizePhone } from '../lib/validation';
import type {
  AuthUser,
  AuthUserResponse,
  SignInValues,
  SignUpValues,
} from '../types/api.types';
import { apiClient, ensureCsrfCookie, postApiVoid } from './client';
import { isApiErrorStatus } from './errors';

function unwrapAuthUser(payload: AuthUserResponse): AuthUser {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Unexpected authentication response from server.');
  }
  if ('data' in payload) {
    return payload.data;
  }
  if ('user' in payload) {
    return payload.user;
  }
  return payload;
}

export async function fetchCurrentUser(
  signal?: AbortSignal,
): Promise<AuthUser | null> {
  try {
    const { data } = await apiClient.get<AuthUserResponse>('/api/user', {
      signal,
    });
    return unwrapAuthUser(data);
  } catch (error) {
    if (isApiErrorStatus(error, 401, 419)) {
      return null;
    }
    throw error;
  }
}

export async function registerClient(payload: SignUpValues): Promise<AuthUser> {
  await ensureCsrfCookie();
  const { data } = await apiClient.post<AuthUserResponse>('/api/register', {
    name: payload.name.trim(),
    email: payload.email.trim(),
    phone: normalizePhone(payload.phone),
    password: payload.password,
    password_confirmation: payload.password_confirmation,
  });
  return unwrapAuthUser(data);
}

export async function loginUser(payload: SignInValues): Promise<AuthUser> {
  await ensureCsrfCookie();
  const { data } = await apiClient.post<AuthUserResponse>('/api/login', {
    email: payload.email.trim(),
    password: payload.password,
    remember: payload.remember,
  });
  return unwrapAuthUser(data);
}

export function logoutUser(): Promise<void> {
  return postApiVoid('/api/logout');
}
