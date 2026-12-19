import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import {
  deleteAdminAvailabilityOverride,
  fetchAdminSchedule,
  saveAdminAvailabilityOverride,
  saveAdminWeeklyRules,
} from '../../../api/adminSchedule.api';
import { adminQueryKeys, catalogQueryKeys } from '../../../api/queryKeys';
import { useAuthUser } from '../../../shared/hooks/useAuthUser';
import {
  notifyApiError,
  notifyInfo,
  notifySuccess,
} from '../../../shared/lib/toast';
import type {
  AdminSchedulePayload,
  AvailabilityRuleInput,
  ScheduleConflictBooking,
} from '../../../shared/types/admin.types';

export function useAdminSchedule() {
  const queryClient = useQueryClient();
  const { data: user } = useAuthUser();
  const [conflicts, setConflicts] = useState<ScheduleConflictBooking[]>([]);

  const query = useQuery({
    queryKey: adminQueryKeys.schedule,
    queryFn: ({ signal }) => fetchAdminSchedule(signal),
    enabled: user?.role === 'admin',
    staleTime: 30_000,
  });

  const invalidateSchedule = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.schedule }),
      queryClient.invalidateQueries({
        queryKey: catalogQueryKeys.availabilityPrefix,
      }),
    ]);
  }, [queryClient]);

  const saveRulesMutation = useMutation({
    mutationFn: saveAdminWeeklyRules,
    onMutate: async (nextRules: AvailabilityRuleInput[]) => {
      await queryClient.cancelQueries({ queryKey: adminQueryKeys.schedule });
      const previous = queryClient.getQueryData<AdminSchedulePayload>(
        adminQueryKeys.schedule,
      );
      if (previous) {
        queryClient.setQueryData<AdminSchedulePayload>(
          adminQueryKeys.schedule,
          {
            ...previous,
            rules: nextRules.map((rule) => {
              const existing = previous.rules.find(
                (item) => item.day_of_week === rule.day_of_week,
              );
              return {
                id:
                  rule.id ?? existing?.id ?? `optimistic-day-${rule.day_of_week}`,
                day_of_week: rule.day_of_week,
                start_time: rule.start_time,
                end_time: rule.end_time,
                is_active: rule.is_active,
              };
            }),
          },
        );
      }
      return { previous };
    },
    onSuccess: (result) => {
      setConflicts(result.conflicts);
      if (result.conflicts.length > 0) {
        notifyInfo(
          'Weekly hours saved with booking notices',
          `${result.conflicts.length} existing reservation(s) remain protected.`,
        );
      } else {
        notifySuccess(
          'Weekly hours saved',
          'Open booking slots now reflect your updated schedule.',
        );
      }
    },
    onError: (error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(adminQueryKeys.schedule, context.previous);
      }
      notifyApiError('Unable to save weekly hours', error);
    },
    onSettled: invalidateSchedule,
  });

  const saveDateScheduleMutation = useMutation({
    mutationFn: saveAdminAvailabilityOverride,
    onSuccess: async (result, payload) => {
      setConflicts(result.conflicts);
      if (result.conflicts.length > 0) {
        notifyInfo(
          'Date schedule saved with booking notices',
          `${result.conflicts.length} existing reservation(s) remain protected.`,
        );
      } else {
        notifySuccess(
          'Date schedule saved',
          `Schedule updated for ${payload.date}.`,
        );
      }
      await invalidateSchedule();
    },
    onError: (error) => notifyApiError('Unable to save date schedule', error),
  });

  const resetDateScheduleMutation = useMutation({
    mutationFn: deleteAdminAvailabilityOverride,
    onMutate: async (overrideId: string) => {
      await queryClient.cancelQueries({ queryKey: adminQueryKeys.schedule });
      const previous = queryClient.getQueryData<AdminSchedulePayload>(
        adminQueryKeys.schedule,
      );
      if (previous) {
        queryClient.setQueryData<AdminSchedulePayload>(
          adminQueryKeys.schedule,
          {
            ...previous,
            overrides: previous.overrides.filter(
              (item) => item.id !== overrideId,
            ),
          },
        );
      }
      return { previous };
    },
    onSuccess: (result) => {
      const nextConflicts = result.conflicts ?? [];
      setConflicts(nextConflicts);
      if (nextConflicts.length > 0) {
        notifyInfo(
          'Date reset with booking notices',
          `${nextConflicts.length} existing reservation(s) remain protected.`,
        );
      } else {
        notifySuccess('Date reset to weekly hours');
      }
    },
    onError: (error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(adminQueryKeys.schedule, context.previous);
      }
      notifyApiError('Unable to reset date schedule', error);
    },
    onSettled: invalidateSchedule,
  });

  const dismissConflicts = useCallback(() => {
    setConflicts([]);
  }, []);

  const isMutating =
    saveRulesMutation.isPending ||
    saveDateScheduleMutation.isPending ||
    resetDateScheduleMutation.isPending;

  return {
    ...query,
    conflicts,
    dismissConflicts,
    saveRulesMutation,
    saveDateScheduleMutation,
    resetDateScheduleMutation,
    isMutating,
  };
}
