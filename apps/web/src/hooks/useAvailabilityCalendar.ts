import { useCallback, useMemo, useState } from 'react';
import {
  formatIsoDateParts,
  formatManilaIsoDate,
  formatManilaMonthYear,
} from '../lib/datetime';
import type { AvailabilityDayCell } from '../types/catalog.types';

const MAX_HORIZON_DAYS = 180;

function getInitialManilaMonth() {
  const now = new Date();
  const todayIso = formatManilaIsoDate(now);
  const maxHorizonIso = formatManilaIsoDate(
    new Date(now.getTime() + MAX_HORIZON_DAYS * 86_400_000),
  );
  const [yearStr, monthStr] = todayIso.split('-');
  return {
    year: Number.parseInt(yearStr, 10),
    month: Number.parseInt(monthStr, 10) - 1,
    todayIso,
    maxHorizonIso,
  };
}

export function useAvailabilityCalendar() {
  const [{ todayIso, maxHorizonIso, year: initialYear, month: initialMonth }] =
    useState(getInitialManilaMonth);
  const [viewPeriod, setViewPeriod] = useState({
    year: initialYear,
    month: initialMonth,
  });
  const [monthDirection, setMonthDirection] = useState(1);
  const [selectedIsoDate, setSelectedIsoDate] = useState<string | null>(null);

  const { year: viewYear, month: viewMonth } = viewPeriod;
  const monthKey = `${viewYear}-${viewMonth}`;

  const monthLabel = useMemo(
    () => formatManilaMonthYear(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const cells = useMemo<AvailabilityDayCell[]>(() => {
    const firstWeekday = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
    const daysInMonth = new Date(
      Date.UTC(viewYear, viewMonth + 1, 0),
    ).getUTCDate();
    const result: AvailabilityDayCell[] = [];

    for (let i = 0; i < firstWeekday; i += 1) {
      const prevDate = new Date(
        Date.UTC(viewYear, viewMonth, i - firstWeekday + 1),
      );
      result.push({
        isoDate: formatIsoDateParts(
          prevDate.getUTCFullYear(),
          prevDate.getUTCMonth(),
          prevDate.getUTCDate(),
        ),
        dayNumber: prevDate.getUTCDate(),
        isCurrentMonth: false,
        isSelectable: false,
      });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = formatIsoDateParts(viewYear, viewMonth, day);
      result.push({
        isoDate: iso,
        dayNumber: day,
        isCurrentMonth: true,
        isSelectable: iso >= todayIso && iso <= maxHorizonIso,
      });
    }

    return result;
  }, [maxHorizonIso, todayIso, viewMonth, viewYear]);

  const goPreviousMonth = useCallback(() => {
    setMonthDirection(-1);
    setViewPeriod(({ year, month }) =>
      month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 },
    );
  }, []);

  const goNextMonth = useCallback(() => {
    setMonthDirection(1);
    setViewPeriod(({ year, month }) =>
      month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 },
    );
  }, []);

  return {
    monthKey,
    monthDirection,
    monthLabel,
    cells,
    selectedIsoDate,
    setSelectedIsoDate,
    goPreviousMonth,
    goNextMonth,
  };
}
