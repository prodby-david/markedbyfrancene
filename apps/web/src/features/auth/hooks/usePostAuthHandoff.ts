import { useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router';
import { authQueryKeys } from '../../../api/queryKeys';
import {
  markPostAuthArrival,
  preparePostAuthNavigation,
  waitForPostAuthHandoff,
} from '../../../routes/postAuth';
import type { PostAuthArrival } from '../../../routes/route.types';
import { resolvePostAuthRedirect } from '../../../routes/routeRedirect';
import type { AuthUser } from '../../../shared/types/api.types';

export function usePostAuthHandoff() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const completeAuthHandoff = async (
    user: AuthUser,
    arrival: PostAuthArrival,
    originPath: string,
  ): Promise<void> => {
    const target = resolvePostAuthRedirect(
      location.state,
      user.role,
      '/bookings',
    );
    await Promise.all([
      preparePostAuthNavigation(queryClient, user, target),
      waitForPostAuthHandoff(),
    ]);
    markPostAuthArrival(arrival);
    queryClient.setQueryData(authQueryKeys.user, user);
    if (window.location.pathname === originPath) {
      void navigate(target, { replace: true });
    }
  };

  return { completeAuthHandoff };
}
