import { useCallback, useMemo, useState } from 'react';
import {
  buildMonthGridDates,
  formatYearMonthIso,
  getInitialManilaYearMonth,
  stepYearMonth,
} from '../lib/calendarGrid';
import {
  formatManilaIsoDate,
  formatManilaMonthYear,
  isValidIsoDate,
} from '../lib/datetime';
import type {
  AvailabilityCalendarDay,
  AvailabilityDayCell,
  AvailabilityDayStatus,
} from '../types/catalog.types';
import { useAvailabilityCalendarQuery } from './useAvailabilityCalendarQuery';

const MAX_HORIZON_DAYS = 180;

export interface UseAvailabilityCalendarOptions {
  serviceId?: string | null;
  addonIds?: string[];
  enabled?: boolean;
  initialIsoDate?: string | null;
}

function getInitialManilaMonth(initialIsoDate?: string | null) {
  const now = new Date();
  const todayIso = formatManilaIsoDate(now);
  const maxHorizonIso = formatManilaIsoDate(
    new Date(now.getTime() + MAX_HORIZON_DAYS * 86_400_000),
  );
  const validInitial =
    isValidIsoDate(initialIsoDate) &&
    initialIsoDate >= todayIso &&
    initialIsoDate <= maxHorizonIso
      ? initialIsoDate
      : null;
  const anchorIso = validInitial ?? todayIso;
  const { year, month } = getInitialManilaYearMonth(anchorIso);
  return {
    year,
    month,
    todayIso,
    maxHorizonIso,
    initialSelectedIsoDate: validInitial,
  };
}

export function useAvailabilityCalendar(
  options?: UseAvailabilityCalendarOptions,
) {
  const [
    {
      todayIso,
      maxHorizonIso,
      year: initialYear,
      month: initialMonth,
      initialSelectedIsoDate,
    },
  ] = useState(() => getInitialManilaMonth(options?.initialIsoDate));
  const [viewPeriod, setViewPeriod] = useState({
    year: initialYear,
    month: initialMonth,
  });
  const [monthDirection, setMonthDirection] = useState(1);
  const [rawSelectedIsoDate, setRawSelectedIsoDate] = useState<string | null>(
    initialSelectedIsoDate,
  );

  const { year: viewYear, month: viewMonth } = viewPeriod;
  const monthKey = `${viewYear}-${viewMonth}`;
  const viewMonthIso = formatYearMonthIso(viewYear, viewMonth);

  const serviceId = options?.serviceId ?? null;
  const addonIds = options?.addonIds;
  const isEnabled = options?.enabled !== false;
  const shouldFetchMonth = Boolean(serviceId && isEnabled);

  const calendarParams = useMemo(
    () =>
      shouldFetchMonth && serviceId
        ? {
            month: viewMonthIso,
            service_id: serviceId,
            addon_ids: addonIds && addonIds.length > 0 ? addonIds : undefined,
          }
        : null,
    [addonIds, serviceId, shouldFetchMonth, viewMonthIso],
  );

  const {
    data: calendarData,
    isPending,
    isFetching,
    isError,
    refetch: refetchCalendarQuery,
  } = useAvailabilityCalendarQuery(calendarParams);

  const matchedMonthData =
    calendarData && calendarData.month === viewMonthIso ? calendarData : null;

  const calendarLoading =
    shouldFetchMonth && (isPending || (isFetching && !matchedMonthData));
  const calendarError = shouldFetchMonth && isError && !matchedMonthData;

  const dayMap = useMemo(() => {
    if (!matchedMonthData) {
      return null;
    }
    const map = new Map<string, AvailabilityCalendarDay>();
    for (const day of matchedMonthData.days) {
      map.set(day.date, day);
    }
    return map;
  }, [matchedMonthData]);

  const selectedIsoDate = useMemo(() => {
    if (!rawSelectedIsoDate) {
      return null;
    }
    if (dayMap && dayMap.has(rawSelectedIsoDate)) {
      return dayMap.get(rawSelectedIsoDate)?.status === 'open'
        ? rawSelectedIsoDate
        : null;
    }
    return rawSelectedIsoDate;
  }, [dayMap, rawSelectedIsoDate]);

  const monthLabel = useMemo(
    () => formatManilaMonthYear(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const cells = useMemo<AvailabilityDayCell[]>(() => {
    return buildMonthGridDates(viewYear, viewMonth, {
      trailingMode: 'none',
    }).map((gridDate) => {
      if (!gridDate.isCurrentMonth) {
        return {
          isoDate: gridDate.isoDate,
          dayNumber: gridDate.dayNumber,
          isCurrentMonth: false,
          isSelectable: false,
          status: 'outside_horizon',
          openSlotsCount: 0,
        };
      }

      const inHorizon =
        gridDate.isoDate >= todayIso && gridDate.isoDate <= maxHorizonIso;

      if (shouldFetchMonth) {
        const entry = dayMap?.get(gridDate.isoDate);
        const status: AvailabilityDayStatus = entry
          ? entry.status
          : inHorizon
            ? 'closed'
            : 'outside_horizon';
        const openSlotsCount = entry?.open_slots_count ?? 0;

        return {
          isoDate: gridDate.isoDate,
          dayNumber: gridDate.dayNumber,
          isCurrentMonth: true,
          isSelectable:
            !calendarLoading && !calendarError && status === 'open',
          status,
          openSlotsCount,
        };
      }

      return {
        isoDate: gridDate.isoDate,
        dayNumber: gridDate.dayNumber,
        isCurrentMonth: true,
        isSelectable: inHorizon,
        status: inHorizon ? 'open' : 'outside_horizon',
        openSlotsCount: 0,
      };
    });
  }, [
    calendarError,
    calendarLoading,
    dayMap,
    maxHorizonIso,
    shouldFetchMonth,
    todayIso,
    viewMonth,
    viewYear,
  ]);

  const goPreviousMonth = useCallback(() => {
    setMonthDirection(-1);
    setViewPeriod((current) => stepYearMonth(current, -1));
  }, []);

  const goNextMonth = useCallback(() => {
    setMonthDirection(1);
    setViewPeriod((current) => stepYearMonth(current, 1));
  }, []);

  const refetchCalendar = useCallback(() => {
    void refetchCalendarQuery();
  }, [refetchCalendarQuery]);

  return {
    monthKey,
    viewMonthIso,
    monthDirection,
    monthLabel,
    cells,
    selectedIsoDate,
    setSelectedIsoDate: setRawSelectedIsoDate,
    goPreviousMonth,
    goNextMonth,
    calendarLoading,
    calendarError,
    refetchCalendar,
  };
}
