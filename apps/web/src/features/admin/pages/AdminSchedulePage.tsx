import { CalendarDays, Clock } from 'lucide-react';
import { PortalButton } from '../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../shared/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../shared/ui/PortalPageHeader';
import { AdminScheduleModals } from '../components/schedule/AdminScheduleModals';
import { AdminScheduleSkeleton } from '../components/schedule/AdminScheduleSkeleton';
import { MonthlyScheduleCalendar } from '../components/schedule/MonthlyScheduleCalendar';
import { ScheduleConflictsBanner } from '../components/schedule/ScheduleConflictsBanner';
import { useAdminSchedule } from '../hooks/useAdminSchedule';
import { useMonthlyScheduleState } from '../hooks/useMonthlyScheduleState';

export function AdminSchedulePage() {
  const {
    data,
    isLoading,
    isError,
    refetch,
    conflicts,
    dismissConflicts,
    saveRulesMutation,
    saveDateScheduleMutation,
    resetDateScheduleMutation,
    isMutating,
  } = useAdminSchedule();

  const scheduleState = useMonthlyScheduleState(data);

  const handleCloseModal = () => {
    if (isMutating) {
      return;
    }
    scheduleState.closeModal();
  };

  return (
    <div className="space-y-7">
      <PortalPageHeader
        title="Schedule"
        description="Customize specific dates and maintain recurring weekly hours. Existing bookings stay protected."
        actions={
          !isError ? (
            <PortalButton
              variant="secondary"
              size="sm"
              disabled={isLoading || !data || isMutating}
              onClick={scheduleState.openWeeklyModal}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>Weekly hours</span>
            </PortalButton>
          ) : undefined
        }
      />

      {isError ? (
        <PortalEmptyState
          icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
          title="Can't load your schedule right now"
          description="Check your internet connection and reload your schedule."
          actionLabel="Reload schedule"
          onAction={() => {
            void refetch();
          }}
        />
      ) : isLoading || !data ? (
        <AdminScheduleSkeleton />
      ) : (
        <div className="space-y-6">
          <ScheduleConflictsBanner
            conflicts={conflicts}
            onDismiss={dismissConflicts}
          />

          <MonthlyScheduleCalendar
            monthKey={scheduleState.monthKey}
            monthDirection={scheduleState.monthDirection}
            monthLabel={scheduleState.monthLabel}
            isCurrentManilaMonth={scheduleState.isCurrentManilaMonth}
            days={scheduleState.monthDays}
            summary={scheduleState.monthSummary}
            activeDateIso={scheduleState.activeDateIso}
            onPreviousMonth={scheduleState.goPreviousMonth}
            onNextMonth={scheduleState.goNextMonth}
            onGoToToday={scheduleState.goToToday}
            onDayClick={scheduleState.handleDayClick}
          />

          <AdminScheduleModals
            activeModal={scheduleState.activeModal}
            activeModalDay={scheduleState.activeModalDay}
            rules={data.rules}
            isSaving={isMutating}
            onCloseModal={handleCloseModal}
            onSaveDateSchedule={async (payload) => {
              await saveDateScheduleMutation.mutateAsync(payload);
              scheduleState.closeModal();
            }}
            onResetDateSchedule={async (overrideId) => {
              await resetDateScheduleMutation.mutateAsync(overrideId);
              scheduleState.closeModal();
            }}
            onSaveWeeklyRules={async (rules) => {
              await saveRulesMutation.mutateAsync(rules);
              scheduleState.closeModal();
            }}
          />
        </div>
      )}
    </div>
  );
}
