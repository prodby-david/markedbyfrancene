import type {
  AdminSchedulePayload,
  AvailabilityOverride,
  AvailabilityRule,
  AvailabilityRuleInput,
  DeleteOverrideResult,
  SaveOverrideResult,
  SaveRulesResult,
  UpsertAvailabilityOverridePayload,
} from '../shared/types/admin.types';
import {
  deleteApiResourceWithData,
  getApiCollection,
  postApiResource,
  putApiResource,
} from './client';

export async function fetchAdminSchedule(
  signal?: AbortSignal,
): Promise<AdminSchedulePayload> {
  const [rules, overrides] = await Promise.all([
    getApiCollection<AvailabilityRule>('/api/admin/availability/rules', {
      signal,
    }),
    getApiCollection<AvailabilityOverride>(
      '/api/admin/availability/overrides',
      { signal },
    ),
  ]);
  return { rules, overrides };
}

export function saveAdminWeeklyRules(
  rules: AvailabilityRuleInput[],
): Promise<SaveRulesResult> {
  return putApiResource<SaveRulesResult>('/api/admin/availability/rules', {
    rules,
  });
}

export function saveAdminAvailabilityOverride(
  payload: UpsertAvailabilityOverridePayload,
): Promise<SaveOverrideResult> {
  return postApiResource<SaveOverrideResult>(
    '/api/admin/availability/overrides',
    payload,
  );
}

export function deleteAdminAvailabilityOverride(
  overrideId: string,
): Promise<DeleteOverrideResult> {
  return deleteApiResourceWithData<DeleteOverrideResult>(
    `/api/admin/availability/overrides/${overrideId}`,
  );
}
