export interface ApiCollectionResponse<T> {
  data: T[];
}

export interface ApiResourceResponse<T> {
  data: T;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ApiPaginatedResponse<T, M = PaginationMeta> {
  data: T[];
  meta: M;
}

export interface ApiValidationErrorResponse {
  message?: string;
  errors?: Record<string, string[]>;
}

type ApiQueryParams = Record<
  string,
  string | number | string[] | number[] | undefined
>;

export interface ApiRequestOptions {
  params?: ApiQueryParams;
  signal?: AbortSignal;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: 'client' | 'admin';
  email_verified_at: string | null;
}

export type AuthUserResponse =
  | ApiResourceResponse<AuthUser>
  | { user: AuthUser }
  | AuthUser;

export interface SignInValues {
  email: string;
  password: string;
  remember: boolean;
}

export interface SignUpValues {
  name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
}
