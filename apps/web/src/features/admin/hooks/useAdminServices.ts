import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createAdminService,
  deleteAdminAddon,
  deleteAdminService,
  fetchAdminAddons,
  fetchAdminServices,
  reorderAdminServices,
  toggleAdminAddon,
  updateAdminService,
  upsertAdminAddon,
} from '../../../api/admin.api';
import { adminQueryKeys, catalogQueryKeys } from '../../../api/queryKeys';
import { useAuthUser } from '../../../shared/hooks/useAuthUser';
import { notifyApiError, notifySuccess } from '../../../shared/lib/toast';
import type {
  UpsertAddonPayload,
  UpsertServicePayload,
} from '../../../shared/types/admin.types';
import type { Service, ServiceAddon } from '../../../shared/types/catalog.types';
import { reorderAdjacentItems } from '../utils/reorderItems';

export function useAdminServices() {
  const queryClient = useQueryClient();
  const { data: user } = useAuthUser();

  const query = useQuery({
    queryKey: adminQueryKeys.services,
    queryFn: ({ signal }) => fetchAdminServices(signal),
    enabled: user?.role === 'admin',
    staleTime: 60_000,
  });

  const addonsQuery = useQuery({
    queryKey: adminQueryKeys.addons,
    queryFn: ({ signal }) => fetchAdminAddons(signal),
    enabled:
      user?.role === 'admin' &&
      query.isSuccess &&
      query.data.length === 0,
    staleTime: 60_000,
  });

  const invalidateServices = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.services }),
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.addons }),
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
    onMutate: async ({ serviceId, payload }) => {
      await queryClient.cancelQueries({ queryKey: adminQueryKeys.services });
      const previous = queryClient.getQueryData<Service[]>(
        adminQueryKeys.services,
      );
      if (previous) {
        queryClient.setQueryData<Service[]>(
          adminQueryKeys.services,
          previous.map((service) =>
            service.id === serviceId ? { ...service, ...payload } : service,
          ),
        );
      }
      return { previous };
    },
    onSuccess: (service) => {
      notifySuccess('Service updated', `${service.name} saved.`);
    },
    onError: (error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(adminQueryKeys.services, context.previous);
      }
      notifyApiError('Unable to update service', error);
    },
    onSettled: invalidateServices,
  });

  const reorderServiceMutation = useMutation({
    mutationFn: ({
      serviceId,
      direction,
    }: {
      serviceId: string;
      direction: 'up' | 'down';
    }) => reorderAdminServices(serviceId, direction),
    onMutate: async ({ serviceId, direction }) => {
      await queryClient.cancelQueries({ queryKey: adminQueryKeys.services });
      const previous = queryClient.getQueryData<Service[]>(
        adminQueryKeys.services,
      );
      if (previous) {
        queryClient.setQueryData<Service[]>(
          adminQueryKeys.services,
          reorderAdjacentItems(previous, serviceId, direction),
        );
      }
      return { previous };
    },
    onSuccess: () => {
      notifySuccess('Service order updated');
    },
    onError: (error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(adminQueryKeys.services, context.previous);
      }
      notifyApiError('Unable to reorder services', error);
    },
    onSettled: invalidateServices,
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
    onMutate: async (addonId: string) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: adminQueryKeys.services }),
        queryClient.cancelQueries({ queryKey: adminQueryKeys.addons }),
      ]);
      const previousServices = queryClient.getQueryData<Service[]>(
        adminQueryKeys.services,
      );
      const previousAddons = queryClient.getQueryData<ServiceAddon[]>(
        adminQueryKeys.addons,
      );
      if (previousServices) {
        queryClient.setQueryData<Service[]>(
          adminQueryKeys.services,
          previousServices.map((service) => ({
            ...service,
            addons: service.addons.map((addon) =>
              addon.id === addonId
                ? { ...addon, is_active: !addon.is_active }
                : addon,
            ),
          })),
        );
      }
      if (previousAddons) {
        queryClient.setQueryData<ServiceAddon[]>(
          adminQueryKeys.addons,
          previousAddons.map((addon) =>
            addon.id === addonId
              ? { ...addon, is_active: !addon.is_active }
              : addon,
          ),
        );
      }
      return { previousServices, previousAddons };
    },
    onSuccess: (addon) => {
      notifySuccess(
        addon.is_active ? 'Add-on enabled' : 'Add-on disabled',
        addon.name,
      );
    },
    onError: (error, _variables, context) => {
      if (context?.previousServices) {
        queryClient.setQueryData(
          adminQueryKeys.services,
          context.previousServices,
        );
      }
      if (context?.previousAddons) {
        queryClient.setQueryData(adminQueryKeys.addons, context.previousAddons);
      }
      notifyApiError('Unable to update add-on', error);
    },
    onSettled: invalidateServices,
  });

  const deleteServiceMutation = useMutation({
    mutationFn: deleteAdminService,
    onSuccess: async () => {
      notifySuccess('Service deleted');
      await invalidateServices();
    },
    onError: (error) => notifyApiError('Unable to delete service', error),
  });

  const deleteAddonMutation = useMutation({
    mutationFn: deleteAdminAddon,
    onSuccess: async () => {
      notifySuccess('Add-on deleted');
      await invalidateServices();
    },
    onError: (error) => notifyApiError('Unable to delete add-on', error),
  });

  const isMutating =
    createServiceMutation.isPending ||
    updateServiceMutation.isPending ||
    deleteServiceMutation.isPending ||
    reorderServiceMutation.isPending ||
    upsertAddonMutation.isPending ||
    toggleAddonMutation.isPending ||
    deleteAddonMutation.isPending;

  const globalAddons = (addonsQuery.data ?? []).filter(
    (addon) => addon.service_id === null,
  );

  return {
    ...query,
    globalAddons,
    createServiceMutation,
    updateServiceMutation,
    deleteServiceMutation,
    reorderServiceMutation,
    upsertAddonMutation,
    toggleAddonMutation,
    deleteAddonMutation,
    isMutating,
  };
}
