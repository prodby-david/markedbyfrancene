import type {
  UpsertAddonPayload,
  UpsertServicePayload,
} from '../shared/types/admin.types';
import type { Service, ServiceAddon } from '../shared/types/catalog.types';
import {
  deleteApiResource,
  getApiCollection,
  patchApiResource,
  postApiResource,
} from './client';

export function fetchAdminServices(signal?: AbortSignal): Promise<Service[]> {
  return getApiCollection<Service>('/api/admin/services', { signal });
}

export function createAdminService(
  payload: UpsertServicePayload,
): Promise<Service> {
  return postApiResource<Service>('/api/admin/services', payload);
}

export function updateAdminService(
  serviceId: string,
  payload: Partial<UpsertServicePayload> & { sort_order?: number },
): Promise<Service> {
  return patchApiResource<Service>(`/api/admin/services/${serviceId}`, payload);
}

export function reorderAdminServices(
  serviceId: string,
  direction: 'up' | 'down',
): Promise<Service[]> {
  return patchApiResource<Service[]>(`/api/admin/services/${serviceId}`, {
    move: direction,
  });
}

export function deleteAdminService(serviceId: string): Promise<void> {
  return deleteApiResource(`/api/admin/services/${serviceId}`);
}

export function fetchAdminAddons(
  signal?: AbortSignal,
): Promise<ServiceAddon[]> {
  return getApiCollection<ServiceAddon>('/api/admin/addons', { signal });
}

export function upsertAdminAddon(
  payload: UpsertAddonPayload,
  addonId?: string,
): Promise<ServiceAddon> {
  return addonId
    ? patchApiResource<ServiceAddon>(`/api/admin/addons/${addonId}`, payload)
    : postApiResource<ServiceAddon>('/api/admin/addons', payload);
}

export function toggleAdminAddon(addonId: string): Promise<ServiceAddon> {
  return patchApiResource<ServiceAddon>(`/api/admin/addons/${addonId}`, {
    toggle_active: true,
  });
}

export function deleteAdminAddon(addonId: string): Promise<void> {
  return deleteApiResource(`/api/admin/addons/${addonId}`);
}
