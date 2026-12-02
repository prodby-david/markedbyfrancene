import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import {
  deleteAdminAvailabilityOverride,
  fetchAdminSchedule,
  saveAdminAvailabilityOverride,
  saveAdminWeeklyRules,
} from '../../../api/admin.api';
import { adminQueryKeys, catalogQueryKeys } from '../../../api/queryKeys';
import { useAuthUser } from '../../../hooks/useAuthUser';
import { notifyApiError, notifyInfo, notifySuccess } from '../../../lib/toast';
import type { ScheduleConflictBooking } from '../../../types/admin.types';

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

  const invalidateSchedule = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.schedule }),
      queryClient.invalidateQueries({
        queryKey: catalogQueryKeys.availabilityPrefix,
      }),
    ]);
  };

  const saveRulesMutation = useMutation({
    mutationFn: saveAdminWeeklyRules,
    onSuccess: async (result) => {
      setConflicts(result.conflicts);
      if (result.conflicts.length > 0) {
        notifyInfo(
          'Weekly hours saved with booking notices',
          `${result.conflicts.length} existing reservation(s) remain protected.`,
        );
      } else {
        notifySuccess(
          'Weekly hours saved',
          'Open booking slots now reflect your updated Asia/Manila schedule.',
        );
      }
      await invalidateSchedule();
    },
    onError: (error) => notifyApiError('Unable to save weekly hours', error),
  });

  const saveOverrideMutation = useMutation({
    mutationFn: saveAdminAvailabilityOverride,
    onSuccess: async (result, payload) => {
      setConflicts(result.conflicts);
      if (result.conflicts.length > 0) {
        notifyInfo(
          'Date override saved with booking notices',
          `${result.conflicts.length} existing reservation(s) remain protected.`,
        );
      } else {
        notifySuccess(
          'Date override saved',
          `Schedule updated for ${payload.date}.`,
        );
      }
      await invalidateSchedule();
    },
    onError: (error) => notifyApiError('Unable to save date override', error),
  });

  const deleteOverrideMutation = useMutation({
    mutationFn: deleteAdminAvailabilityOverride,
    onSuccess: async () => {
      notifySuccess('Date override removed');
      await invalidateSchedule();
    },
    onError: (error) => notifyApiError('Unable to remove date override', error),
  });

  const dismissConflicts = useCallback(() => {
    setConflicts([]);
  }, []);

  const isMutating =
    saveRulesMutation.isPending ||
    saveOverrideMutation.isPending ||
    deleteOverrideMutation.isPending;

  return {
    ...query,
    conflicts,
    dismissConflicts,
    saveRulesMutation,
    saveOverrideMutation,
    deleteOverrideMutation,
    isMutating,
  };
}
