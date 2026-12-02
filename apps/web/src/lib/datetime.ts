export const SHORT_WEEKDAYS = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
] as const;

const manilaDateFormatter = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

const manilaShortDateFormatter = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const manilaWeekdayShortFormatter = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila',
  weekday: 'short',
  month: 'short',
  day: 'numeric',
});

const manilaMonthYearFormatter = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila',
  month: 'long',
  year: 'numeric',
});

const manilaTimeFormatter = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

const manilaTime24Formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Manila',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const manilaHourFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Manila',
  hour: 'numeric',
  hourCycle: 'h23',
});

const manilaIsoPartsFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Manila',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const manilaFullDayFormatter = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila',
  weekday: 'long',
  month: 'long',
  day: 'numeric',
});

function parseDate(input: Date | string): Date | null {
  const parsed = typeof input === 'string' ? new Date(input) : input;
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatIsoDateParts(
  year: number,
  monthIndex: number,
  day: number,
): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function formatManilaMonthYear(year: number, monthIndex: number): string {
  return manilaMonthYearFormatter.format(new Date(Date.UTC(year, monthIndex, 15)));
}

export function formatManilaDate(isoTimestamp: string): string {
  const parsed = parseDate(isoTimestamp);
  return parsed ? manilaDateFormatter.format(parsed) : isoTimestamp;
}

export function formatManilaDateTime(isoTimestamp: string): string {
  const parsed = parseDate(isoTimestamp);
  return parsed
    ? `${manilaShortDateFormatter.format(parsed)}, ${manilaTimeFormatter.format(parsed)} PHT`
    : isoTimestamp;
}

export function formatManilaStartTime(isoTimestamp: string): string {
  const parsed = parseDate(isoTimestamp);
  return parsed ? manilaTimeFormatter.format(parsed) : isoTimestamp;
}

export function formatManilaTimeRange(startIso: string, endIso: string): string {
  const start = parseDate(startIso);
  const end = parseDate(endIso);
  if (!start || !end) {
    return `${startIso} to ${endIso}`;
  }
  return `${manilaTimeFormatter.format(start)} to ${manilaTimeFormatter.format(end)} PHT`;
}

export function formatManilaFullToday(dateInput: Date = new Date()): string {
  const parsed = parseDate(dateInput);
  return parsed ? manilaFullDayFormatter.format(parsed) : '';
}

export function formatManilaIsoDate(dateInput: Date | string): string {
  const parsed = parseDate(dateInput);
  return parsed ? manilaIsoPartsFormatter.format(parsed) : '';
}

export function formatManilaShortDay(isoDate: string): string {
  const parsed = parseDate(`${isoDate}T04:00:00Z`);
  return parsed ? manilaWeekdayShortFormatter.format(parsed) : isoDate;
}

export function formatManilaTimeInput(isoTimestamp: string): string {
  const parsed = parseDate(isoTimestamp);
  return parsed ? manilaTime24Formatter.format(parsed) : '09:00';
}

export function getManilaTimeGreeting(date: Date = new Date()): string {
  const hour = Number.parseInt(manilaHourFormatter.format(date), 10);
  if (Number.isNaN(hour) || hour < 12) {
    return 'Good morning';
  }
  if (hour < 18) {
    return 'Good afternoon';
  }
  return 'Good evening';
}
