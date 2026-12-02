import { CalendarDays } from 'lucide-react';
import { Skeleton } from '../../../components/ui/Skeleton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../components/ui/PortalPageHeader';
import { DateOverridesManager } from '../components/DateOverridesManager';
import { WeeklyHoursEditor } from '../components/WeeklyHoursEditor';
import { useAdminSchedule } from '../hooks/useAdminSchedule';

export function AdminSchedulePage() {
  const {
    data,
    isLoading,
    isError,
    refetch,
    conflicts,
    dismissConflicts,
    saveRulesMutation,
    saveOverrideMutation,
    deleteOverrideMutation,
    isMutating,
  } = useAdminSchedule();

  const rulesKey =
    data?.rules
      .map(
        (r) =>
          `${r.day_of_week}-${r.is_active}-${r.start_time}-${r.end_time}`,
      )
      .join('|') ?? 'empty';

  return (
    <div className="space-y-7">
      <PortalPageHeader
        title="Schedule"
        description="Choose your regular open days and block off dates when you're unavailable. Existing bookings stay protected."
      />

      {isError ? (
        <PortalEmptyState
          icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
          title="Can't load your schedule right now"
          description="Check your internet connection and tap Try again."
          actionLabel="Try again"
          onAction={() => {
            void refetch();
          }}
        />
      ) : isLoading || !data ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <Skeleton className="h-[440px] w-full xl:col-span-5" />
          <Skeleton className="h-[440px] w-full xl:col-span-7" />
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
          <div className="min-w-0 xl:sticky xl:top-20 xl:col-span-5">
            <WeeklyHoursEditor
              key={rulesKey}
              rules={data.rules}
              isSaving={isMutating}
              onSaveRules={async (rules) => {
                await saveRulesMutation.mutateAsync(rules);
              }}
            />
          </div>

          <div className="min-w-0 xl:col-span-7">
            <DateOverridesManager
              overrides={data.overrides}
              conflicts={conflicts}
              isSaving={isMutating}
              onDismissConflicts={dismissConflicts}
              onSaveOverride={async (payload) => {
                await saveOverrideMutation.mutateAsync(payload);
              }}
              onDeleteOverride={async (overrideId) => {
                await deleteOverrideMutation.mutateAsync(overrideId);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
