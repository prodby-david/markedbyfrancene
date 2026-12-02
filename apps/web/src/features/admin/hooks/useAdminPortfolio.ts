import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createAdminPortfolioItem,
  deleteAdminPortfolioItem,
  fetchAdminPortfolio,
  reorderAdminPortfolioItems,
  updateAdminPortfolioItem,
} from '../../../api/admin.api';
import { adminQueryKeys, catalogQueryKeys } from '../../../api/queryKeys';
import { useAuthUser } from '../../../hooks/useAuthUser';
import { notifyApiError, notifySuccess } from '../../../lib/toast';
import type { UpsertPortfolioItemPayload } from '../../../types/admin.types';

export function useAdminPortfolio() {
  const queryClient = useQueryClient();
  const { data: user } = useAuthUser();

  const query = useQuery({
    queryKey: adminQueryKeys.portfolio,
    queryFn: ({ signal }) => fetchAdminPortfolio(signal),
    enabled: user?.role === 'admin',
    staleTime: 60_000,
  });

  const invalidatePortfolio = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.portfolio }),
      queryClient.invalidateQueries({
        queryKey: catalogQueryKeys.portfolioPrefix,
      }),
    ]);
  };

  const createItemMutation = useMutation({
    mutationFn: createAdminPortfolioItem,
    onSuccess: async (item) => {
      notifySuccess('Portfolio look added', item.title);
      await invalidatePortfolio();
    },
    onError: (error) => notifyApiError('Unable to add portfolio look', error),
  });

  const updateItemMutation = useMutation({
    mutationFn: ({
      itemId,
      payload,
    }: {
      itemId: string;
      payload: Partial<UpsertPortfolioItemPayload>;
    }) => updateAdminPortfolioItem(itemId, payload),
    onSuccess: async (item) => {
      notifySuccess('Portfolio look updated', item.title);
      await invalidatePortfolio();
    },
    onError: (error) =>
      notifyApiError('Unable to update portfolio look', error),
  });

  const reorderItemMutation = useMutation({
    mutationFn: ({
      itemId,
      direction,
    }: {
      itemId: string;
      direction: 'up' | 'down';
    }) => reorderAdminPortfolioItems(itemId, direction),
    onSuccess: async () => {
      notifySuccess('Lookbook order updated');
      await invalidatePortfolio();
    },
    onError: (error) => notifyApiError('Unable to reorder portfolio', error),
  });

  const deleteItemMutation = useMutation({
    mutationFn: deleteAdminPortfolioItem,
    onSuccess: async () => {
      notifySuccess('Portfolio look deleted');
      await invalidatePortfolio();
    },
    onError: (error) =>
      notifyApiError('Unable to delete portfolio look', error),
  });

  const isMutating =
    createItemMutation.isPending ||
    updateItemMutation.isPending ||
    reorderItemMutation.isPending ||
    deleteItemMutation.isPending;

  return {
    ...query,
    createItemMutation,
    updateItemMutation,
    reorderItemMutation,
    deleteItemMutation,
    isMutating,
  };
}
