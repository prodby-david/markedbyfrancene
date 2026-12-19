import { formatManilaDate } from '../../../../shared/lib/datetime';
import { PortalModal } from '../../../../shared/ui/PortalModal';
import { SCHEDULE_WEEKDAYS } from '../../constants/scheduleConstants';
import type { AdminScheduleModalsProps } from '../../types/schedule.types';
import { ScheduleDayEditor } from './ScheduleDayEditor';
import { WeeklyHoursEditor } from './WeeklyHoursEditor';

export function AdminScheduleModals({
  activeModal,
  activeModalDay,
  rules,
  isSaving,
  onCloseModal,
  onSaveDateSchedule,
  onResetDateSchedule,
  onSaveWeeklyRules,
}: AdminScheduleModalsProps) {
  return (
    <>
      <PortalModal
        isOpen={
          activeModal.kind === 'day' &&
          Boolean(activeModalDay) &&
          !activeModalDay?.isPast
        }
        onClose={onCloseModal}
        size="md"
        title={
          activeModalDay
            ? formatManilaDate(`${activeModalDay.isoDate}T04:00:00Z`)
            : ''
        }
        description={
          activeModalDay ? SCHEDULE_WEEKDAYS[activeModalDay.weekday] : undefined
        }
      >
        {activeModalDay && (
          <ScheduleDayEditor
            key={activeModalDay.isoDate}
            day={activeModalDay}
            isSaving={isSaving}
            onCancel={onCloseModal}
            onSaveDateSchedule={onSaveDateSchedule}
            onResetToWeekly={onResetDateSchedule}
          />
        )}
      </PortalModal>

      <PortalModal
        isOpen={activeModal.kind === 'weekly'}
        onClose={onCloseModal}
        size="md"
        title="Weekly hours"
        description="Default hours applied across every month unless customized on specific dates."
      >
        <WeeklyHoursEditor
          key={activeModal.kind === 'weekly' ? 'weekly-open' : 'weekly-closed'}
          rules={rules}
          isSaving={isSaving}
          onCancel={onCloseModal}
          onSaveRules={onSaveWeeklyRules}
        />
      </PortalModal>
    </>
  );
}
