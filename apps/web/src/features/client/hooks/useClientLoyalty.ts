import { useQuery } from '@tanstack/react-query';
import { fetchClientLoyalty } from '../../../api/clientPortal.api';
import { clientQueryKeys } from '../../../api/queryKeys';
import { useAuthUser } from '../../../hooks/useAuthUser';

export function useClientLoyaltyQuery() {
  const { data: user } = useAuthUser();

  return useQuery({
    queryKey: clientQueryKeys.loyalty,
    queryFn: ({ signal }) => fetchClientLoyalty(signal),
    enabled: user?.role === 'client',
    retry: false,
    staleTime: 30_000,
  });
}
