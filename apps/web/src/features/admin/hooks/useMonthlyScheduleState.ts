import { useCallback, useMemo, useState } from 'react';
import {
  getInitialManilaYearMonth,
  stepYearMonth,
  type YearMonth,
} from '../../../shared/lib/calendarGrid';
import {
  formatManilaIsoDate,
  formatManilaMonthYear,
} from '../../../shared/lib/datetime';
import type { AdminSchedulePayload } from '../../../shared/types/admin.types';
import type {
  MonthlyCalendarDay,
  ScheduleModalState,
} from '../types/schedule.types';
import {
  buildMonthlyScheduleDays,
  summarizeMonthDays,
} from '../utils/scheduleCalendarGrid';

function getTodayManilaInfo(): YearMonth & { todayIso: string } {
  const todayIso = formatManilaIsoDate(new Date());
  const period = getInitialManilaYearMonth(todayIso);
  return { ...period, todayIso };
}

export function useMonthlyScheduleState(schedule?: AdminSchedulePayload) {
  const [todayInfo] = useState(getTodayManilaInfo);
  const [viewPeriod, setViewPeriod] = useState<YearMonth>({
    year: todayInfo.year,
    month: todayInfo.month,
  });
  const [monthDirection, setMonthDirection] = useState(1);

  const scheduleRules = schedule?.rules;
  const scheduleOverrides = schedule?.overrides;

  const rules = useMemo(() => scheduleRules ?? [], [scheduleRules]);
  const allOverrides = useMemo(
    () =>
      [...(scheduleOverrides ?? [])].sort((a, b) =>
        a.date.localeCompare(b.date),
      ),
    [scheduleOverrides],
  );

  const monthKey = `${viewPeriod.year}-${viewPeriod.month}`;
  const monthLabel = useMemo(
    () => formatManilaMonthYear(viewPeriod.year, viewPeriod.month),
    [viewPeriod.month, viewPeriod.year],
  );
  const isCurrentManilaMonth =
    viewPeriod.year === todayInfo.year && viewPeriod.month === todayInfo.month;

  const monthDays = useMemo(
    () =>
      buildMonthlyScheduleDays(
        viewPeriod.year,
        viewPeriod.month,
        rules,
        allOverrides,
        todayInfo.todayIso,
      ),
    [
      allOverrides,
      rules,
      todayInfo.todayIso,
      viewPeriod.month,
      viewPeriod.year,
    ],
  );

  const daysByDate = useMemo(() => {
    const map = new Map<string, MonthlyCalendarDay>();
    for (const day of monthDays) {
      if (day.isCurrentMonth && !day.isPast) {
        map.set(day.isoDate, day);
      }
    }
    return map;
  }, [monthDays]);

  const monthSummary = useMemo(
    () => summarizeMonthDays(monthDays),
    [monthDays],
  );

  const [activeModal, setActiveModal] = useState<ScheduleModalState>({
    kind: 'none',
  });

  const activeDateIso =
    activeModal.kind === 'day' ? activeModal.isoDate : null;

  const activeModalDay = useMemo(() => {
    if (activeModal.kind !== 'day') {
      return null;
    }
    return daysByDate.get(activeModal.isoDate) ?? null;
  }, [activeModal, daysByDate]);

  const resetInteraction = useCallback(() => {
    setActiveModal({ kind: 'none' });
  }, []);

  const handleDayClick = useCallback(
    (isoDate: string) => {
      const targetDay = daysByDate.get(isoDate);
      if (!targetDay || !targetDay.isCurrentMonth || targetDay.isPast) {
        return;
      }
      setActiveModal({ kind: 'day', isoDate });
    },
    [daysByDate],
  );

  const openWeeklyModal = useCallback(() => {
    setActiveModal({ kind: 'weekly' });
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal({ kind: 'none' });
  }, []);

  const navigateMonth = useCallback(
    (delta: -1 | 1) => {
      setMonthDirection(delta);
      setViewPeriod((current) => stepYearMonth(current, delta));
      resetInteraction();
    },
    [resetInteraction],
  );

  const goPreviousMonth = useCallback(() => {
    navigateMonth(-1);
  }, [navigateMonth]);

  const goNextMonth = useCallback(() => {
    navigateMonth(1);
  }, [navigateMonth]);

  const goToToday = useCallback(() => {
    const direction =
      viewPeriod.year > todayInfo.year ||
      (viewPeriod.year === todayInfo.year &&
        viewPeriod.month > todayInfo.month)
        ? -1
        : 1;
    setMonthDirection(direction);
    setViewPeriod({ year: todayInfo.year, month: todayInfo.month });
    resetInteraction();
  }, [
    resetInteraction,
    todayInfo.month,
    todayInfo.year,
    viewPeriod.month,
    viewPeriod.year,
  ]);

  return {
    todayIso: todayInfo.todayIso,
    monthKey,
    monthDirection,
    monthLabel,
    isCurrentManilaMonth,
    monthDays,
    monthSummary,
    rules,
    activeModal,
    activeDateIso,
    activeModalDay,
    handleDayClick,
    openWeeklyModal,
    closeModal,
    goPreviousMonth,
    goNextMonth,
    goToToday,
  };
}
