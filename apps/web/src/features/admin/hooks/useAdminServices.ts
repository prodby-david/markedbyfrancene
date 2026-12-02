import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createAdminService,
  fetchAdminServices,
  reorderAdminServices,
  toggleAdminAddon,
  updateAdminService,
  upsertAdminAddon,
} from '../../../api/admin.api';
import { adminQueryKeys, catalogQueryKeys } from '../../../api/queryKeys';
import { useAuthUser } from '../../../hooks/useAuthUser';
import { notifyApiError, notifySuccess } from '../../../lib/toast';
import type {
  UpsertAddonPayload,
  UpsertServicePayload,
} from '../../../types/admin.types';

export function useAdminServices() {
  const queryClient = useQueryClient();
  const { data: user } = useAuthUser();

  const query = useQuery({
    queryKey: adminQueryKeys.services,
    queryFn: ({ signal }) => fetchAdminServices(signal),
    enabled: user?.role === 'admin',
    staleTime: 60_000,
  });

  const invalidateServices = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.services }),
      queryClient.invalidateQueries({ queryKey: catalogQueryKeys.services }),
      queryClient.invalidateQueries({
        queryKey: catalogQueryKeys.availabilityPrefix,
      }),
    ]);
  };

  const createServiceMutation = useMutation({
    mutationFn: createAdminService,
    onSuccess: async (service) => {
      notifySuccess(
        'Service created',
        `${service.name} added to your service catalog.`,
      );
      await invalidateServices();
    },
    onError: (error) => notifyApiError('Unable to create service', error),
  });

  const updateServiceMutation = useMutation({
    mutationFn: ({
      serviceId,
      payload,
    }: {
      serviceId: string;
      payload: Partial<UpsertServicePayload>;
    }) => updateAdminService(serviceId, payload),
    onSuccess: async (service) => {
      notifySuccess('Service updated', `${service.name} saved.`);
      await invalidateServices();
    },
    onError: (error) => notifyApiError('Unable to update service', error),
  });

  const reorderServiceMutation = useMutation({
    mutationFn: ({
      serviceId,
      direction,
    }: {
      serviceId: string;
      direction: 'up' | 'down';
    }) => reorderAdminServices(serviceId, direction),
    onSuccess: async () => {
      notifySuccess('Service order updated');
      await invalidateServices();
    },
    onError: (error) => notifyApiError('Unable to reorder services', error),
  });

  const upsertAddonMutation = useMutation({
    mutationFn: ({
      payload,
      addonId,
    }: {
      payload: UpsertAddonPayload;
      addonId?: string;
    }) => upsertAdminAddon(payload, addonId),
    onSuccess: async (addon, variables) => {
      notifySuccess(
        variables.addonId ? 'Add-on updated' : 'Add-on created',
        addon.name,
      );
      await invalidateServices();
    },
    onError: (error) => notifyApiError('Unable to save add-on', error),
  });

  const toggleAddonMutation = useMutation({
    mutationFn: toggleAdminAddon,
    onSuccess: async (addon) => {
      notifySuccess(
        addon.is_active ? 'Add-on enabled' : 'Add-on disabled',
        addon.name,
      );
      await invalidateServices();
    },
    onError: (error) => notifyApiError('Unable to update add-on', error),
  });

  const isMutating =
    createServiceMutation.isPending ||
    updateServiceMutation.isPending ||
    reorderServiceMutation.isPending ||
    upsertAddonMutation.isPending ||
    toggleAddonMutation.isPending;

  return {
    ...query,
    createServiceMutation,
    updateServiceMutation,
    reorderServiceMutation,
    upsertAddonMutation,
    toggleAddonMutation,
    isMutating,
  };
}
