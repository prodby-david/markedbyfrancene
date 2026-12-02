import axios from 'axios';
import type {
  ApiCollectionResponse,
  ApiRequestOptions,
  ApiResourceResponse,
} from '../types/api.types';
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
    'Content-Type': 'application/json',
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

export async function ensureCsrfCookie(signal?: AbortSignal): Promise<void> {
  await apiClient.get('/sanctum/csrf-cookie', { signal });
}

export async function getApiCollection<T>(
  url: string,
  options?: ApiRequestOptions,
): Promise<T[]> {
  const { data } = await apiClient.get<ApiCollectionResponse<T>>(url, options);
  return data.data;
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
  await ensureCsrfCookie();
  const { data } = await apiClient[method]<ApiResourceResponse<T>>(url, body);
  return data.data;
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

export async function postApiVoid(url: string, body?: unknown): Promise<void> {
  await ensureCsrfCookie();
  await apiClient.post(url, body);
}

export async function deleteApiResource(url: string): Promise<void> {
  await ensureCsrfCookie();
  await apiClient.delete(url);
}
