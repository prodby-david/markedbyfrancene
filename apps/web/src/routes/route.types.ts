import type { AuthUser } from '../types/api.types';

export interface RequireAuthProps {
  allowedRoles?: readonly AuthUser['role'][];
}

export interface RedirectLocationState {
  from?: string;
}
