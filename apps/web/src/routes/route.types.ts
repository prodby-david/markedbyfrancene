import type { AuthUser } from '../shared/types/api.types';

export interface RequireAuthProps {
  allowedRoles?: readonly AuthUser['role'][];
}

export interface RedirectLocationState {
  from?: string;
}

export type PostAuthArrivalKind = 'login' | 'register';

export interface PostAuthArrival {
  kind: PostAuthArrivalKind;
  toastTitle: string;
  toastDescription?: string;
}
