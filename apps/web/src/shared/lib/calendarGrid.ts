import {
  formatIsoDateParts,
  formatManilaIsoDate,
  isValidIsoDate,
} from './datetime';

export interface YearMonth {
  year: number;
  month: number; // 0-based (0..11)
}

export interface CalendarGridDate {
  isoDate: string;
  year: number;
  month: number;
  dayNumber: number;
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  isCurrentMonth: boolean;
}

export function getInitialManilaYearMonth(
  anchorIsoDate?: string | null,
): YearMonth {
  const resolvedIso = isValidIsoDate(anchorIsoDate)
    ? anchorIsoDate
    : formatManilaIsoDate(new Date());
  const [yearStr = '2026', monthStr = '01'] = resolvedIso.split('-');
  return {
    year: Number.parseInt(yearStr, 10),
    month: Number.parseInt(monthStr, 10) - 1,
  };
}

export function formatYearMonthIso(year: number, month: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}`;
}

export function stepYearMonth(
  current: YearMonth,
  deltaMonths: number,
): YearMonth {
  const next = new Date(Date.UTC(current.year, current.month + deltaMonths, 1));
  return {
    year: next.getUTCFullYear(),
    month: next.getUTCMonth(),
  };
}

function toCalendarGridDate(
  utcDate: Date,
  isCurrentMonth: boolean,
): CalendarGridDate {
  const cellYear = utcDate.getUTCFullYear();
  const cellMonth = utcDate.getUTCMonth();
  const dayNumber = utcDate.getUTCDate();
  return {
    isoDate: formatIsoDateParts(cellYear, cellMonth, dayNumber),
    year: cellYear,
    month: cellMonth,
    dayNumber,
    dayOfWeek: utcDate.getUTCDay() as CalendarGridDate['dayOfWeek'],
    isCurrentMonth,
  };
}

export function buildMonthGridDates(
  year: number,
  month: number,
  options?: { trailingMode?: 'none' | 'complete-week' | 'six-rows' },
): CalendarGridDate[] {
  const trailingMode = options?.trailingMode ?? 'none';
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const leadingAndCurrentCount = firstWeekday + daysInMonth;

  let trailingCount = 0;
  if (trailingMode === 'complete-week') {
    trailingCount = (7 - (leadingAndCurrentCount % 7)) % 7;
  } else if (trailingMode === 'six-rows') {
    trailingCount = Math.max(0, 42 - leadingAndCurrentCount);
  }

  const dates: CalendarGridDate[] = [];

  for (let i = 0; i < firstWeekday; i += 1) {
    const prevDate = new Date(Date.UTC(year, month, i - firstWeekday + 1));
    dates.push(toCalendarGridDate(prevDate, false));
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const currentDate = new Date(Date.UTC(year, month, day));
    dates.push(toCalendarGridDate(currentDate, true));
  }

  for (let i = 1; i <= trailingCount; i += 1) {
    const nextDate = new Date(Date.UTC(year, month, daysInMonth + i));
    dates.push(toCalendarGridDate(nextDate, false));
  }

  return dates;
}
