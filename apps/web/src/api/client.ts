import axios from 'axios';
import type {
  ApiCollectionResponse,
  ApiPaginatedResponse,
  ApiRequestOptions,
  ApiResourceResponse,
  PaginationMeta,
} from '../shared/types/api.types';
import { isApiErrorStatus } from './errors';
import { queryClient, syncAuthSession } from './queryClient';

const AUTH_ENDPOINTS = ['/api/user', '/api/login', '/api/register'] as const;

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000',
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: {
    Accept: 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (isApiErrorStatus(error, 401) && axios.isAxiosError(error)) {
      const pathname = (error.config?.url ?? '').split('?', 1)[0];
      if (!AUTH_ENDPOINTS.some((endpoint) => pathname.endsWith(endpoint))) {
        syncAuthSession(queryClient, null);
      }
    }
    return Promise.reject(error);
  },
);

let pendingCsrfRequest: Promise<void> | null = null;

function hasXsrfCookie(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  return document.cookie
    .split('; ')
    .some(
      (entry) =>
        entry.startsWith('XSRF-TOKEN=') &&
        entry.length > 'XSRF-TOKEN='.length,
    );
}

export async function ensureCsrfCookie(force = false): Promise<void> {
  if (!force && hasXsrfCookie()) {
    return;
  }
  if (!pendingCsrfRequest) {
    pendingCsrfRequest = apiClient
      .get('/sanctum/csrf-cookie')
      .then(() => undefined)
      .finally(() => {
        pendingCsrfRequest = null;
      });
  }
  await pendingCsrfRequest;
}

export async function withCsrfRetry<T>(request: () => Promise<T>): Promise<T> {
  await ensureCsrfCookie();
  try {
    return await request();
  } catch (error) {
    if (!isApiErrorStatus(error, 419)) {
      throw error;
    }
    await ensureCsrfCookie(true);
    return request();
  }
}

export async function getApiCollection<T>(
  url: string,
  options?: ApiRequestOptions,
): Promise<T[]> {
  const { data } = await apiClient.get<ApiCollectionResponse<T>>(url, options);
  return data.data;
}

export async function getApiPaginated<T, M = PaginationMeta>(
  url: string,
  options?: ApiRequestOptions,
): Promise<ApiPaginatedResponse<T, M>> {
  const { data } = await apiClient.get<ApiPaginatedResponse<T, M>>(
    url,
    options,
  );
  return data;
}

export async function getApiResource<T>(
  url: string,
  options?: ApiRequestOptions,
): Promise<T> {
  const { data } = await apiClient.get<ApiResourceResponse<T>>(url, options);
  return data.data;
}

async function mutateApiResource<T>(
  method: 'post' | 'patch' | 'put',
  url: string,
  body?: unknown,
): Promise<T> {
  return withCsrfRetry(async () => {
    const { data } = await apiClient[method]<ApiResourceResponse<T>>(url, body);
    return data.data;
  });
}

export function postApiResource<T>(url: string, body?: unknown): Promise<T> {
  return mutateApiResource<T>('post', url, body);
}

export function patchApiResource<T>(url: string, body?: unknown): Promise<T> {
  return mutateApiResource<T>('patch', url, body);
}

export function putApiResource<T>(url: string, body?: unknown): Promise<T> {
  return mutateApiResource<T>('put', url, body);
}

export function postApiVoid(url: string, body?: unknown): Promise<void> {
  return withCsrfRetry(async () => {
    await apiClient.post(url, body);
  });
}

export function deleteApiResource(url: string): Promise<void> {
  return withCsrfRetry(async () => {
    await apiClient.delete(url);
  });
}

export function deleteApiResourceWithData<T>(url: string): Promise<T> {
  return withCsrfRetry(async () => {
    const { data } = await apiClient.delete<ApiResourceResponse<T>>(url);
    return data.data;
  });
}
