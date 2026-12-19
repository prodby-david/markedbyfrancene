import { sanitizeContactNumber } from '../shared/lib/validation';
import type {
  AuthUser,
  AuthUserResponse,
  SignInValues,
  SignUpValues,
} from '../shared/types/api.types';
import { apiClient, postApiVoid, withCsrfRetry } from './client';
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

export function registerClient(payload: SignUpValues): Promise<AuthUser> {
  return withCsrfRetry(async () => {
    const { data } = await apiClient.post<AuthUserResponse>('/api/register', {
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: sanitizeContactNumber(payload.phone),
      password: payload.password,
      password_confirmation: payload.password_confirmation,
    });
    return unwrapAuthUser(data);
  });
}

export function loginUser(payload: SignInValues): Promise<AuthUser> {
  return withCsrfRetry(async () => {
    const { data } = await apiClient.post<AuthUserResponse>('/api/login', {
      email: payload.email.trim(),
      password: payload.password,
      remember: payload.remember,
    });
    return unwrapAuthUser(data);
  });
}

export async function logoutUser(): Promise<void> {
  try {
    await postApiVoid('/api/logout');
  } catch (error) {
    if (isApiErrorStatus(error, 401, 419)) {
      return;
    }
    throw error;
  }
}

export async function requestPasswordReset(email: string): Promise<string> {
  return withCsrfRetry(async () => {
    const { data } = await apiClient.post<{ message: string }>(
      '/api/forgot-password',
      { email: email.trim().toLowerCase() },
    );
    return data.message;
  });
}

export async function resetPassword(payload: {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}): Promise<string> {
  return withCsrfRetry(async () => {
    const { data } = await apiClient.post<{ message: string }>(
      '/api/reset-password',
      {
        token: payload.token,
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
        password_confirmation: payload.password_confirmation,
      },
    );
    return data.message;
  });
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SHA1_HEX_PATTERN = /^[0-9a-f]{40}$/i;

export async function verifyEmailLink(params: {
  id: string;
  hash: string;
  expires: string;
  signature: string;
}): Promise<{ message: string; user: AuthUser | null }> {
  const id = params.id.trim();
  const hash = params.hash.trim();

  if (!UUID_PATTERN.test(id) || !SHA1_HEX_PATTERN.test(hash)) {
    throw new Error('This verification link is invalid or malformed.');
  }

  const { data } = await apiClient.get<{
    message?: string;
    data?: AuthUser;
  }>(
    `/api/email/verify/${encodeURIComponent(id)}/${encodeURIComponent(hash)}`,
    {
      params: {
        expires: params.expires,
        signature: params.signature,
      },
    },
  );

  return {
    message: data.message ?? 'Email verified successfully.',
    user: data.data ?? null,
  };
}
